import { useEffect, useState } from 'react';
import { Remote } from '@ps5-react/core';
import { downloadQueue, storageRoots } from './downloads.js';
import { downloadRoot } from './download-root.js';
import { pkgMode } from './pkg-mode.js';
import { debridSettings, setDebridFallbackKey, setDebridKey } from './debrid-settings.js';
import { providerInfo } from './debrid.js';
import { loadList, saveList } from './saved.js';
import { createRemoteControl, pageTexts } from './remote-control.js';

  // The phone's control page as a setting (feature 4.3): "on" means the small HTTP server runs
  // for the whole session — and starts again on the next launch — so the page on the phone keeps
  // working while the player is elsewhere in the app. Kept in settings.json as `remote` only
  // while it is on, like autoPowerOff.
  var SETTINGS = "settings.json";
  var control = null;
  var on = loadList(SETTINGS, "settings").remote === true;
  var holds = 0;
  var holdRole = "primary";
  var listeners = /* @__PURE__ */ new Set();

  function phoneControl() {
    return control ?? (control = createRemoteControl({
      remote: Remote,
      queue: downloadQueue,
      texts: pageTexts,
      chosen: downloadRoot,
      pkgMode,
      debrid: debridSettings,
      setDebridKey,
      setDebridFallbackKey,
      providerName: (id) => providerInfo(id)?.name || "",
      roots: () => {
        try {
          return storageRoots();
        } catch {
          return [];
        }
      }
    }));
  }

  function setPhoneControl(value) {
    on = value;
    const { remote: _old, ...settings } = loadList(SETTINGS, "settings");
    saveList(SETTINGS, "settings", value ? { ...settings, remote: true } : settings);
    // Starting and stopping report their own failure through the snapshot, so a host that will
    // not listen shows up in the row instead of taking the toggle with it.
    if (value) phoneControl().start();
    else if (holds === 0) phoneControl().stop();
    for (const listener of listeners) listener(value);
  }

  // Debrid setup borrows the same server without writing the Phone control setting: the QR
  // dialog holds it while it is open, and lets it go when it closes, unless the setting is on.
  // `role` says which key the phone form saves: "primary" (default) or "fallback".
  function holdRemote(role = "primary") {
    holds += 1;
    holdRole = role === "fallback" ? "fallback" : "primary";
    const snap = phoneControl().start();
    phoneControl().setDebridSetup(true, holdRole);
    return snap;
  }

  function releaseRemote() {
    if (holds > 0) holds -= 1;
    phoneControl().setDebridSetup(holds > 0, holdRole);
    if (!on && holds === 0) phoneControl().stop();
    return phoneControl().snapshot();
  }

  // What the row shows: the setting as pressed, and the server's own account of itself — the
  // address to open on the phone, whether one is there, and anything the host refused.
  function usePhoneControl() {
    const [enabled, setEnabled] = (0, useState)(on);
    const [state, setState] = (0, useState)(() => phoneControl().snapshot());
    (0, useEffect)(() => {
      listeners.add(setEnabled);
      const off = phoneControl().subscribe(setState);
      return () => {
        listeners.delete(setEnabled);
        off();
      };
    }, []);
    return { enabled, url: state.url, status: state.status, error: state.error };
  }

  // The server as it is now, including while debrid setup holds it with the setting still off.
  function useRemotePage() {
    const [state, setState] = (0, useState)(() => phoneControl().snapshot());
    (0, useEffect)(() => phoneControl().subscribe(setState), []);
    return state;
  }

  // The server comes up at launch when the player left it on: the page is reachable before
  // anyone opens settings. `start` records a host that refuses to listen as an error, so a
  // console without networking launches like any other.
  if (on) phoneControl().start();

export { holdRemote, phoneControl, releaseRemote, setPhoneControl, usePhoneControl, useRemotePage };
