import { useEffect, useState } from 'react';
import { loadList, saveList } from './saved.js';

  // The unit every speed the store shows is written in: MB/s (1024 ** 2 bytes a second, as the
  // download engine and the speed limit count) or Mbps (megabits a second: bytes x 8 / 1e6).
  // Kept in settings.json as `speedUnit` only while it is "mbps" — a fresh install shows MB/s,
  // like every earlier build. The choice takes effect at once, no restart.
  var SETTINGS = "settings.json";
  var UNITS = ["mbs", "mbps"];
  var saved = loadList(SETTINGS, "settings").speedUnit;
  var unit = UNITS.includes(saved) ? saved : "mbs";
  var listeners = /* @__PURE__ */ new Set();
  function speedUnit() {
    return unit;
  }
  function setSpeedUnit(next) {
    if (!UNITS.includes(next) || next === unit) return;
    unit = next;
    const { speedUnit: _old, ...settings } = loadList(SETTINGS, "settings");
    saveList(SETTINGS, "settings", next === "mbs" ? settings : { ...settings, speedUnit: next });
    for (const listener of listeners) listener(next);
  }
  function stepSpeedUnit() {
    setSpeedUnit(unit === "mbs" ? "mbps" : "mbs");
  }
  function useSpeedUnit() {
    const [value, setValue] = (0, useState)(unit);
    (0, useEffect)(() => {
      listeners.add(setValue);
      setValue(unit);
      return () => {
        listeners.delete(setValue);
      };
    }, []);
    return value;
  }

export { speedUnit, setSpeedUnit, stepSpeedUnit, useSpeedUnit, UNITS };
