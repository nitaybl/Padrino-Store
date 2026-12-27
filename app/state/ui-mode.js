import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';

  // Which of the store's two interfaces is on: "classic" (the warm-gold rail look every earlier
  // build shipped) or "redesign" (the opt-in studio interface: top bar, sharper geometry, its own
  // palette and the editorial layouts in Spotlight, the game page and Settings). Kept in
  // settings.json as `redesign: true` only while it is on; switching redraws the shell at once.
  var SETTINGS = "settings.json";
  var saved = loadList(SETTINGS, "settings").redesign;
  var redesign = saved === true;
  var listeners = /* @__PURE__ */ new Set();
  function isRedesign() {
    return redesign;
  }
  function uiMode() {
    return redesign ? "redesign" : "classic";
  }
  function setRedesign(value) {
    const on = Boolean(value);
    if (on === redesign) return;
    redesign = on;
    const { redesign: _old, ...settings } = loadList(SETTINGS, "settings");
    saveList(SETTINGS, "settings", on ? { ...settings, redesign: true } : settings);
    for (const listener of listeners) listener(redesign);
  }
  function useRedesign() {
    const [value, setValue] = (0, useState)(redesign);
    (0, useEffect)(() => {
      listeners.add(setValue);
      setValue(redesign);
      return () => {
        listeners.delete(setValue);
      };
    }, []);
    return value;
  }

export { isRedesign, setRedesign, uiMode, useRedesign };
