import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';
import { providerIdOfName } from './debrid.js';

  // How many parallel connections a debrid link may use. TorBox's CDN nodes kill a transfer when
  // too many connections hit them at once, and one connection already saturates them, so "auto"
  // gives TorBox 1 and the other services 16 (the old fixed number); the player can pin 1, 2, 4, 8
  // or 16 in Settings. Ordinary hoster links keep the engine's 64. Kept in settings.json as
  // `debridConnections` only while it is not "auto".
  var SETTINGS = "settings.json";
  var CHOICES = ["auto", 1, 2, 4, 8, 16];
  var TORBOX_CONNECTIONS = 1;
  var OTHER_CONNECTIONS = 16;
  var saved = loadList(SETTINGS, "settings").debridConnections;
  var choice = CHOICES.includes(saved) ? saved : "auto";
  var listeners = /* @__PURE__ */ new Set();
  function debridConnections() {
    return choice;
  }
  function setDebridConnections(next) {
    if (!CHOICES.includes(next) || next === choice) return;
    choice = next;
    const { debridConnections: _old, ...settings } = loadList(SETTINGS, "settings");
    saveList(SETTINGS, "settings", next === "auto" ? settings : { ...settings, debridConnections: next });
    for (const listener of listeners) listener(next);
  }
  // The number the engine is given for a debrid link of the named service ("TorBox", "Real-Debrid").
  function connectionsForDebrid(providerName) {
    if (typeof choice === "number") return choice;
    const id = providerIdOfName(providerName) || (typeof providerName === "string" ? providerName.toLowerCase() : "");
    return id === "torbox" ? TORBOX_CONNECTIONS : OTHER_CONNECTIONS;
  }
  function useDebridConnections() {
    const [value, setValue] = (0, useState)(choice);
    (0, useEffect)(() => {
      listeners.add(setValue);
      setValue(choice);
      return () => {
        listeners.delete(setValue);
      };
    }, []);
    return value;
  }

export { CHOICES, OTHER_CONNECTIONS, TORBOX_CONNECTIONS, connectionsForDebrid, debridConnections, setDebridConnections, useDebridConnections };
