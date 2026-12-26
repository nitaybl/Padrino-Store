import { useEffect, useState } from 'react';
import { colors } from './colors.js';
import { loadList, saveList } from '../state/saved.js';

  // Themes: one palette per look. Every screen reads the single `colors` object (ui/colors.js), so
  // switching a theme rewrites its fields in place; index.jsx keys the shell on the theme name, so
  // the current screen redraws with the new palette at once. Kept in settings.json as `theme` only
  // while it is not "gold" (the Padrino look every earlier build shipped).
  var SETTINGS = "settings.json";
  var THEMES = {
    gold: {
      label: "Gold",
      canvas: "#121110", rail: "#0f0e0c", surface: "#1c1a17", surface2: "#26231f", surface3: "#302c27",
      fg: "#f5f1ea", muted: "#a39c92", subtle: "#6e675e",
      accent: "#e09f3e", accentBright: "#f2b655", accentInk: "#1a1408", accentFg: "#1a1408",
      ok: "#a7f3d0", warn: "#fde68a", info: "#a5f3fc"
    },
    midnight: {
      label: "Midnight",
      canvas: "#0b1220", rail: "#080d18", surface: "#111a2e", surface2: "#17223b", surface3: "#1f2d4c",
      fg: "#eaf2ff", muted: "#9fb2d0", subtle: "#64769a",
      accent: "#38bdf8", accentBright: "#7dd3fc", accentInk: "#04131f", accentFg: "#04202f",
      ok: "#6ee7b7", warn: "#fcd34d", info: "#a5f3fc"
    },
    ember: {
      label: "Ember",
      canvas: "#150c0b", rail: "#100807", surface: "#1e1210", surface2: "#2a1916", surface3: "#38221d",
      fg: "#fff1ea", muted: "#c8a89b", subtle: "#8d6c60",
      accent: "#f97316", accentBright: "#fb923c", accentInk: "#1c0d03", accentFg: "#200d02",
      ok: "#86efac", warn: "#fde68a", info: "#93c5fd"
    },
    emerald: {
      label: "Emerald",
      canvas: "#0a1310", rail: "#07100c", surface: "#10201a", surface2: "#163026", surface3: "#1e3f32",
      fg: "#eafff5", muted: "#9ec8b8", subtle: "#628d7d",
      accent: "#34d399", accentBright: "#6ee7b7", accentInk: "#04231a", accentFg: "#032018",
      ok: "#86efac", warn: "#fde68a", info: "#7dd3fc"
    },
    mono: {
      label: "Mono",
      canvas: "#0f0f10", rail: "#0a0a0b", surface: "#1a1a1c", surface2: "#252528", surface3: "#323236",
      fg: "#fafafa", muted: "#b4b4b8", subtle: "#75757c",
      accent: "#e4e4e7", accentBright: "#ffffff", accentInk: "#101012", accentFg: "#111113",
      ok: "#a7f3d0", warn: "#fde68a", info: "#a5f3fc"
    }
  };
  var ORDER = ["gold", "midnight", "ember", "emerald", "mono"];
  var saved = loadList(SETTINGS, "settings").theme;
  var current = THEMES[saved] ? saved : "gold";
  var listeners = /* @__PURE__ */ new Set();
  function apply(name) {
    const palette = THEMES[name] || THEMES.gold;
    for (const key of Object.keys(palette)) {
      if (key !== "label") colors[key] = palette[key];
    }
  }
  apply(current);
  function themeName() {
    return current;
  }
  function setTheme(name) {
    if (!THEMES[name] || name === current) return;
    current = name;
    apply(name);
    const { theme: _old, ...settings } = loadList(SETTINGS, "settings");
    saveList(SETTINGS, "settings", name === "gold" ? settings : { ...settings, theme: name });
    for (const listener of listeners) listener(name);
  }
  function useTheme() {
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
  function themeOptions() {
    return ORDER.map((id) => ({ id, label: THEMES[id].label }));
  }

export { THEMES, ORDER, apply, setTheme, themeName, themeOptions, useTheme };
