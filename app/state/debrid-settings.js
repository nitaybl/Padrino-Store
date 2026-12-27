import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';

  // The debrid service a player pays for, and the key that proves it: Real-Debrid, AllDebrid, TorBox or
  // Premiumize. With one set, the store asks the service for a direct link to a hoster's file before it
  // downloads (state/debrid.js) and takes the fast link it answers; without one, or when the service
  // says no, the download goes the way it always did. Kept in settings.json beside the speed limit,
  // on the console only: the backup (state/backup.js) exports lists, never settings, so the key stays
  // out of it.
  // MODIFIED: an optional second service (fallback) may stand behind the first: the player turns it on
  // with a checkbox in Settings, picks another of the four and gives its key. The resolver tries the
  // first service, then the fallback when the first does not carry the host or refuses it.
  var PROVIDERS = ["realdebrid", "alldebrid", "torbox", "premiumize"];
  var SETTINGS = "settings.json";
  var KEY_MAX = 256;
  var validProvider = (value) => PROVIDERS.includes(value);
  // A key is what the site's page shows: one token, no spaces, no control characters.
  var validKey = (value) => typeof value === "string" && value.length > 0 && value.length <= KEY_MAX && !/[\s\x00-\x1f\x7f]/.test(value);
  var emptyFallback = () => ({ enabled: false, provider: null, key: "" });
  function readFallback(saved, primary) {
    if (!saved || typeof saved !== "object") return emptyFallback();
    const provider = validProvider(saved.provider) && saved.provider !== primary ? saved.provider : null;
    return { enabled: saved.enabled === true, provider, key: validKey(saved.key) ? saved.key : "" };
  }
  function read() {
    const saved = loadList(SETTINGS, "settings").debrid;
    if (!saved || typeof saved !== "object") return { provider: null, key: "", fallback: emptyFallback() };
    const provider = validProvider(saved.provider) ? saved.provider : null;
    return {
      provider,
      key: validKey(saved.key) ? saved.key : "",
      fallback: readFallback(saved.fallback, provider)
    };
  }
  var current = read();
  var listeners = /* @__PURE__ */ new Set();
  function store(next) {
    current = {
      provider: next.provider && validProvider(next.provider) ? next.provider : null,
      key: typeof next.key === "string" ? next.key : "",
      fallback: {
        enabled: next.fallback?.enabled === true,
        provider: next.fallback?.provider && validProvider(next.fallback.provider) ? next.fallback.provider : null,
        key: typeof next.fallback?.key === "string" ? next.fallback.key : ""
      }
    };
    const { debrid: _old, ...settings } = loadList(SETTINGS, "settings");
    const fallback = current.fallback;
    const hasFallback = Boolean(fallback.enabled || fallback.provider || fallback.key);
    const keep = current.provider || current.key || hasFallback
      ? {
          ...settings,
          debrid: {
            provider: current.provider,
            key: current.key,
            ...(hasFallback ? { fallback: { enabled: fallback.enabled, provider: fallback.provider, key: fallback.key } } : {})
          }
        }
      : settings;
    saveList(SETTINGS, "settings", keep);
    for (const listener of listeners) listener(current);
  }
  // The provider and the key, as the settings hold them; `provider` is null when the feature is off.
  // `fallback` is always there: enabled, plus its own provider and key.
  var debridSettings = () => current;
  // The services to ask, in order: the first one, then the fallback when it is switched on and has
  // both a provider and a key. A service without both is skipped (it would refuse every link).
  function activeDebridServices() {
    const services = [];
    if (current.provider && current.key) services.push({ role: "primary", provider: current.provider, key: current.key });
    const fallback = current.fallback;
    if (fallback.enabled && fallback.provider && fallback.key && fallback.provider !== current.provider)
      services.push({ role: "fallback", provider: fallback.provider, key: fallback.key });
    return services;
  }
  function setDebridProvider(provider) {
    if (provider !== null && !validProvider(provider)) return;
    if (provider === current.provider) return;
    let fallback = current.fallback;
    // The fallback must be another service: picking it as the first clears it.
    if (provider && fallback.provider === provider) fallback = emptyFallback();
    store({ provider, key: current.key, fallback });
  }
  // The key is trimmed of the spaces a copy brings along; an empty one clears it. A key the
  // pattern refuses throws, so the dialog that asked for it can say so.
  function setDebridKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed && !validKey(trimmed)) throw new Error("The key has characters a key never has (spaces, line breaks) or is too long.");
    if (trimmed === current.key) return;
    store({ ...current, key: trimmed });
  }
  // The fallback service: switched on with a checkbox; on first switch-on it picks the first other
  // service so the player only has to paste a key, and they can change it afterwards.
  function setDebridFallbackEnabled(enabled) {
    const on = Boolean(enabled);
    if (on === current.fallback.enabled) return;
    let fallback = { ...current.fallback, enabled: on };
    if (on && !fallback.provider) {
      fallback.provider = PROVIDERS.find((id) => id !== current.provider) || null;
      fallback.key = "";
    }
    store({ ...current, fallback });
  }
  function setDebridFallbackProvider(provider) {
    if (!validProvider(provider) || provider === current.provider) return;
    if (provider === current.fallback.provider) return;
    store({ ...current, fallback: { enabled: current.fallback.enabled, provider, key: "" } });
  }
  function setDebridFallbackKey(key) {
    const trimmed = String(key ?? "").trim();
    if (trimmed && !validKey(trimmed)) throw new Error("The key has characters a key never has (spaces, line breaks) or is too long.");
    if (trimmed === current.fallback.key) return;
    store({ ...current, fallback: { ...current.fallback, key: trimmed } });
  }
  // Listeners for code outside React (state/downloads.js warms the new service's host list when the
  // player picks one in Settings so the source picker's pills are ready at once).
  function subscribeDebridSettings(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  function useDebridSettings() {
    const [value, setValue] = (0, useState)(current);
    (0, useEffect)(() => {
      listeners.add(setValue);
      setValue(current);
      return () => {
        listeners.delete(setValue);
      };
    }, []);
    return value;
  }
  // What a padrino-debrid.txt at the root of a USB drive says: the key alone on its first line, or a
  // JSON object naming the provider too ({"provider": "torbox", "key": "..."}), for a player who would
  // rather not type fifty characters with a controller. Throws when the file says neither.
  var KEY_FILE = "padrino-debrid.txt";
  function readKeyFile(text) {
    const body = String(text ?? "").replace(/^\uFEFF/, "").trim();
    if (!body) throw new Error(`${KEY_FILE} is empty.`);
    if (body.startsWith("{")) {
      let parsed;
      try {
        parsed = JSON.parse(body);
      } catch {
        throw new Error(`${KEY_FILE} is not valid JSON.`);
      }
      const key = String(parsed?.key ?? parsed?.apikey ?? parsed?.token ?? "").trim();
      if (!validKey(key)) throw new Error(`${KEY_FILE} names no key.`);
      const provider = typeof parsed.provider === "string" ? parsed.provider.toLowerCase().replace(/[^a-z]/g, "") : null;
      return { key, provider: validProvider(provider) ? provider : null };
    }
    const key = body.split(/\r?\n/)[0].trim();
    if (!validKey(key)) throw new Error(`${KEY_FILE} does not hold a key.`);
    return { key, provider: null };
  }
  // The key file on one of the drives (roots as state/downloads.js storageRoots lists them): the first
  // found is read and applied. Null when no drive carries one.
  function importKeyFile(fs, roots) {
    for (const root of roots) {
      const path = `${root}/${KEY_FILE}`;
      let exists = false;
      try {
        exists = fs.exists(path);
      } catch {
        exists = false;
      }
      if (!exists) continue;
      const found = readKeyFile(fs.readFile(path));
      if (found.provider) setDebridProvider(found.provider);
      setDebridKey(found.key);
      return { path, ...found };
    }
    return null;
  }
  // The key as a settings row shows it: its first and last characters, the middle hidden.
  function maskKey(key) {
    if (!key) return "";
    if (key.length <= 8) return "\u2022".repeat(key.length);
    return `${key.slice(0, 4)}\u2022\u2022${key.slice(-4)}`;
  }

export { KEY_FILE, KEY_MAX, PROVIDERS, activeDebridServices, debridSettings, importKeyFile, maskKey, readKeyFile, setDebridFallbackEnabled, setDebridFallbackKey, setDebridFallbackProvider, setDebridKey, setDebridProvider, subscribeDebridSettings, useDebridSettings, validKey };
