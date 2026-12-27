// Padrino Store — Settings screen: full-width rail (categories) + detail pane.
// Replaces the old SideSheet overlay with a console-native layout.

import '../assets/Inter-Regular.ttf';
import '../assets/JetBrainsMono-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { useEffect, useState } from 'react';
import { chooseLanguage, languageChoice, systemLocale, useT } from '../i18n/index.js';
import { formatDate2, formatPercent2 } from '../i18n/core.js';
import { LOCALES } from '../i18n/locales.js';
import { exportBackup } from '../state/backup.js';
import { repair } from '../state/repair.js';
import { reset } from '../state/reset.js';
import { formatBytes } from '../state/size.js';
import { setDownloadRoot, useDownloadRoot } from '../state/download-root.js';
import { downloadQueue, driveShortName, storageRoots } from '../state/downloads.js';
import { replaceRecent, useRecent } from '../state/recent.js';
import { replaceSearches, useSearchHistory } from '../search/history.js';
import { useStoreActions, useWishlist } from '../state/store.jsx';
import { BackupList } from './BackupSheet.jsx';
import { setBgm, useBgm } from './Bgm.jsx';
import { FocusRing } from './FocusRing.jsx';
import { Icon } from './Icon.jsx';
import { colors } from './colors.js';
import { EASE_OUT } from './ease.js';
import { LEVELS, setVibrationLevel, useVibrationLevel } from './haptics.js';
import { setLightBarEnabled, useLightBarEnabled } from './lightBar.js';
import { LIMITS, setSpeedLimit, useSpeedLimit } from '../state/speed-limit.js';
import { setDeletePackages, useDeletePackages } from '../state/package-cleanup.js';
import { MODES, setPkgMode, usePkgMode } from '../state/pkg-mode.js';
import { setAutoPowerOff, useAutoPowerOff } from '../state/auto-power-off.js';
import { setPhoneControl, usePhoneControl } from '../state/phone-control.js';
import { ASKS, ORIGINAL, setForgeAsk, setForgeOriginal, useForgeState } from '../state/forge-ask.js';
import { PROVIDERS as DEBRID_PROVIDERS, importKeyFile, maskKey, setDebridFallbackEnabled, setDebridFallbackKey, setDebridFallbackProvider, setDebridKey, setDebridProvider, useDebridSettings } from '../state/debrid-settings.js';
import { providerInfo } from '../state/debrid.js';
import { debridResolver } from '../state/downloads.js';
import { CHOICES as CONNECTION_CHOICES, setDebridConnections, useDebridConnections } from '../state/debrid-connections.js';
import { UNITS as SPEED_UNITS, setSpeedUnit, useSpeedUnit } from '../state/speed-unit.js';
import { formatSpeedLimit } from '../downloads/format.js';
import { setRedesign, useRedesign } from '../state/ui-mode.js';
import { setTheme, themeOptions, useTheme } from './themes.js';
import { QrCode } from './QrCode.jsx';
import { URLDialog } from '../downloads/URLDialog.jsx';
import { PhoneKeyDialog } from './PhoneKeyDialog.jsx';
import { useNavActions } from '../state/nav.jsx';
import { playError, playNotify } from './sounds.js';
import { GUTTER, HAIRLINE, HAIRLINE_FOCUS, RADIUS_CARD, RADIUS_PILL, ROW_H, SEGMENT_H } from './tokens.js';
import { ButtonHints } from './ButtonHints.jsx';
import { HINT } from './Legend.jsx';
import { FileSystem, FocusScope, Linking, ScrollView, Text, View, motion, transitions, useIsFocused } from '@ps5-react/core';

  var nameOf = (code) => LOCALES.find((locale2) => locale2.code === code).name;
  var listAnim = { hidden: {}, shown: { transition: { staggerChildren: 0.04, delayChildren: 0.08 } } };
  var itemAnim = { hidden: { opacity: 0, y: 12 }, shown: { opacity: 1, y: 0, transition: transitions.panel } };
  var SETTINGS_HINTS = [HINT.select, HINT.back];
  // The broken-link report: the settings screen cannot know which link failed, so it opens the
  // store's own form straight away and the form asks for the game and the address.
  var REPORT_URL = "https://github.com/B4ckd0orl/Padrino-Store/issues/new?template=broken-link.yml&title=%5BBroken%20link%5D%20";

  function CategoryRow({ icon, label, detail: detail2, current, focusKey, autoFocus, onPress, index }) {
    const focused = useIsFocused();
    const redesigned = useRedesign();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey, autoFocus, onPress, style: (_state) => [
      { position: "relative", height: redesigned ? 64 : ROW_H, flexDirection: "row", alignItems: "center", gap: 14, borderRadius: RADIUS_CARD, paddingHorizontal: redesigned ? 16 : 18, marginHorizontal: redesigned ? 0 : 12, marginBottom: redesigned ? 6 : 4 },
      current ? { backgroundColor: colors.surface2, ...(redesigned ? { borderWidth: 1, borderColor: colors.surface3 } : null) } : null,
      _state.focused && !current ? { backgroundColor: colors.surface } : null
    ], children: [
      current ? /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: redesigned ? 12 : 14, bottom: redesigned ? 12 : 14, left: 0, width: 3, borderRadius: redesigned ? 0 : 2, backgroundColor: colors.accent } }) : null,
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(Icon, { name: icon, size: 20, color: current || focused ? colors.accent : colors.subtle }),
      /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: 2 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: redesigned ? 700 : 600, color: current ? colors.fg : focused ? colors.fg : colors.muted, numberOfLines: 1 }, children: label }),
        detail2 ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 17, color: colors.subtle, numberOfLines: 1 }, children: detail2 }) : null
      ] }),
      redesigned && index != null ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "JetBrainsMono-Regular", fontSize: 16, fontWeight: 700, color: current ? colors.accent : colors.subtle, letterSpacing: 0.8 }, children: String(index + 1).padStart(2, "0") }) : null
    ] });
  }

  // How long a press of "start over" stays armed to press again. The same shape as the downloads'
  // own delete (downloads/DownloadRow.jsx ARM_MS): long enough to press twice, short enough that a
  // player who walks away and comes back is asked again.
  var ARM_RESET_MS = 3e3;

  function FlatRow({ focusKey, autoFocus, onPress, onBlur, children, armed }) {
    return /* @__PURE__ */ (0, jsx)(View, { focusKey, autoFocus, onPress, onBlur, style: (_state) => [
      { position: "relative", minHeight: ROW_H, flexDirection: "row", alignItems: "center", borderRadius: RADIUS_CARD, paddingHorizontal: 18, paddingVertical: 14, borderWidth: 1, borderColor: armed ? colors.accent : HAIRLINE },
      _state.focused ? { backgroundColor: colors.surface2, borderColor: HAIRLINE_FOCUS } : null,
      armed ? { backgroundColor: colors.accent } : null
    ], children: [/* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }), children] });
  }

  function LanguageFace({ name, detail: detail2, checked, onAccent }) {
    const focused = useIsFocused();
    const nameInk = onAccent ? colors.accentFg : colors.fg;
    const detailInk = onAccent ? colors.accentFg + "cc" : focused ? colors.fg : colors.muted;
    return /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, flexDirection: "row", alignItems: "center", gap: 14 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: 2 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: nameInk }, children: name }),
        /* @__PURE__ */ (0, jsx)(Text, { style: [{ fontFamily: "Inter-Regular", fontSize: 19, lineHeight: 26 }, { color: detailInk }], children: detail2 })
      ] }),
      checked ? /* @__PURE__ */ (0, jsx)(Icon, { name: "check", color: onAccent ? colors.accentFg : colors.accent }) : /* @__PURE__ */ (0, jsx)(View, { style: { width: 24, height: 24 } })
    ] });
  }

  function LanguageRow({ code, name, detail: detail2, checked, onPress }) {
    return /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: `language:${code}`, onPress, armed: checked, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name, detail: detail2, checked, onAccent: checked }) });
  }

  function SpeedSegment({ limit, chosen }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:speed:${limit}`, autoFocus: chosen, onPress: () => setSpeedLimit(limit), style: { position: "relative", flex: limit ? 1 : 2, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: limit ? formatSpeedLimit(limit) : t2("settings.speedUnlimited") }) })
    ] });
  }

  function SpeedLimit() {
    const t2 = useT();
    const limit = useSpeedLimit();
    // Subscribes the row to the speed unit setting so the limit text redraws in MB/s or Mbps.
    useSpeedUnit();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.speedLimit") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: limit ? formatSpeedLimit(limit) : t2("settings.speedUnlimited") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.speedLimitDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: LIMITS.map((value) => /* @__PURE__ */ (0, jsx)(SpeedSegment, { limit: value, chosen: value === limit }, value)) })
    ] });
  }

  // One segment of a two-way choice (the speed unit): filled with the accent when chosen.
  function ChoiceSegment({ focusKey, label, chosen, onPress }) {
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey, onPress, style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      chosen ? /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }) : null,
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: label }) })
    ] });
  }

  // Speeds everywhere in the store (downloads panel, rows, charts): MB/s (1024**2 bytes a second,
  // as the engine counts) or Mbps (megabits: bytes x 8 / 1e6), kept in settings.json.
  function SpeedUnit() {
    const t2 = useT();
    const unit = useSpeedUnit();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.speedUnit") }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.speedUnitDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: SPEED_UNITS.map((value) => /* @__PURE__ */ (0, jsx)(ChoiceSegment, { focusKey: `settings:unit:${value}`, label: t2(value === "mbps" ? "settings.unitMbps" : "settings.unitMbs"), chosen: value === unit, onPress: () => setSpeedUnit(value) }, value)) })
    ] });
  }

  // Parallel connections a debrid link may open: auto gives TorBox 1 (its CDN nodes kill a
  // transfer on too many connections) and the other services 16; the player can pin any value.
  function ConnectionsPick() {
    const t2 = useT();
    const value = useDebridConnections();
    const label = (choice) => choice === "auto" ? t2("settings.connectionsAuto") : String(choice);
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.connections") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: label(value) })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.connectionsDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: CONNECTION_CHOICES.map((choice) => /* @__PURE__ */ (0, jsx)(ChoiceSegment, { focusKey: `settings:connections:${choice}`, label: label(choice), chosen: choice === value, onPress: () => setDebridConnections(choice) }, String(choice))) })
    ] });
  }

  // The opt-in studio interface (state/ui-mode.js): on redraws the whole shell in the redesigned
  // look, off returns to the classic gold rail and the themes below.
  function RedesignPick() {
    const t2 = useT();
    const on = useRedesign();
    return /* @__PURE__ */ (0, jsx)(ToggleRow, { name: "redesign", label: t2("settings.redesign"), detail: t2("settings.redesignDetail"), on, onChange: setRedesign });
  }

  // The look of the store: one palette per theme (ui/themes.js rewrites colors in place; index.jsx
  // redraws the shell under the new palette at once).
  function ThemePick() {
    const t2 = useT();
    const current = useTheme();
    const options = themeOptions();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.theme") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: t2(`theme.${current}`) })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.themeDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 6 }, children: options.map((option) => /* @__PURE__ */ (0, jsx)(ChoiceSegment, { focusKey: `settings:theme:${option.id}`, label: t2(`theme.${option.id}`), chosen: option.id === current, onPress: () => setTheme(option.id) }, option.id)) })
    ] });
  }

  function PackagesSegment({ on, chosen }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:packages:${on ? "on" : "off"}`, autoFocus: chosen, onPress: () => setDeletePackages(on), style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: t2(on ? "settings.on" : "settings.off") }) })
    ] });
  }

  function DeletePackages() {
    const t2 = useT();
    const on = useDeletePackages();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.deletePackages") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: on ? t2("settings.on") : t2("settings.off") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.deletePackagesDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: [true, false].map((value) => /* @__PURE__ */ (0, jsx)(PackagesSegment, { on: value, chosen: value === on }, String(value))) })
    ] });
  }

  // What happens to a game folder once its pack has been verified (forge-ask.js): removed, kept,
  // or asked about each time -- the same three-way row as the PKG downloads one above it.
  function OriginalSegment({ mode, chosen }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:original:${mode}`, autoFocus: chosen, onPress: () => setForgeOriginal(mode), style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: t2(mode === "on" ? "settings.on" : mode === "off" ? "settings.off" : "settings.original.ask") }) })
    ] });
  }

  function DeleteOriginal() {
    const t2 = useT();
    const { original } = useForgeState();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.original") }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.originalDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: ORIGINAL.map((value) => /* @__PURE__ */ (0, jsx)(OriginalSegment, { mode: value, chosen: value === original }, value)) })
    ] });
  }

  // What a finished download is offered (forge-ask.js): asked about each time, packed at once
  // with zstd or LZ4, or left alone -- four answers in one row, like the three-way ones above.
  function AskSegment({ mode, chosen }) {
    const t2 = useT();
    const label = mode === "ask" ? "settings.original.ask" : `forge.ask.${mode}`;
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:ask:${mode}`, autoFocus: chosen, onPress: () => setForgeAsk(mode), style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: t2(label) }) })
    ] });
  }

  function AfterDownload() {
    const t2 = useT();
    const { ask } = useForgeState();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.afterDownload") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: t2(ask === "ask" ? "settings.original.ask" : `forge.ask.${ask}`) })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.afterDownloadDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: ASKS.map((value) => /* @__PURE__ */ (0, jsx)(AskSegment, { mode: value, chosen: value === ask }, value)) })
    ] });
  }

  // Where a PKG downloads (pkg-mode.js): asked each time, in Padrino Store, or in the background on the PS5.
  function PkgModeSegment({ mode, chosen }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:pkg:${mode}`, autoFocus: chosen, onPress: () => setPkgMode(mode), style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: t2(`settings.pkgMode.${mode}`) }) })
    ] });
  }

  function PkgMode() {
    const t2 = useT();
    const mode = usePkgMode();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.pkgMode") }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.pkgModeDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: MODES.map((value) => /* @__PURE__ */ (0, jsx)(PkgModeSegment, { mode: value, chosen: value === mode }, value)) })
    ] });
  }

  // The console turning itself off once the download queue has been busy and goes quiet, like the
  // other on/off rows: written to settings.json the moment it is pressed (state/auto-power-off.js).
  function AutoPowerOff() {
    const t2 = useT();
    const on = useAutoPowerOff();
    return /* @__PURE__ */ (0, jsx)(ToggleRow, { name: "autooff", label: t2("settings.autoPowerOff"), detail: t2("settings.autoPowerOffDetail"), on, onChange: setAutoPowerOff });
  }

  // The phone's control page (state/phone-control.js): on means the server runs for the whole
  // session, and while it is on the row shows the address the phone opens — the console is on
  // the same network, so the page is a plain http:// on the phone's browser.
  function PhoneControl() {
    const t2 = useT();
    const { enabled, url, status, error } = usePhoneControl();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.remote") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: t2(enabled ? "settings.on" : "settings.off") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.remoteDetail") })
      ] }),
      // While it is on: the QR to scan with the phone's camera and the address beside it (the page
      // the phone opens — the console is on the same network).
      enabled ? /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 22, paddingTop: 4 }, children: [
        url ? /* @__PURE__ */ (0, jsx)(QrCode, { value: url, size: 200 }) : null,
        /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: 8 }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 18, lineHeight: 26, color: url ? colors.accent : colors.subtle }, children: url || t2("settings.remoteNoAddress") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 17, color: colors.subtle, lineHeight: 24 }, children: error ? t2("settings.remoteFailed") : status === "connected" ? t2("settings.remoteConnected") : t2("settings.remoteWaiting") })
        ] })
      ] }) : null,
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: [true, false].map((value) => /* @__PURE__ */ (0, jsx)(OnOffSegment, { name: "remote", on: value, chosen: value === enabled, onPress: () => setPhoneControl(value) }, String(value))) })
    ] });
  }

  // The drive downloads go to (issue #103), laid out like the speed limit: every drive in view,
  // plus Automatic for the app's own pick. It shows only when there is more than one drive.
  function DiskSegment({ root, label, chosen }) {
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:disk:${root ?? "auto"}`, autoFocus: chosen, onPress: () => setDownloadRoot(root), style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: label }) })
    ] });
  }

  function DiskForDownloads() {
    const t2 = useT();
    const root2 = useDownloadRoot();
    const [roots] = (0, useState)(() => {
      try {
        return storageRoots();
      } catch {
        return ["/data"];
      }
    });
    if (roots.length < 2) return null;
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.disk") }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.diskDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: [null, ...roots].map((value) => /* @__PURE__ */ (0, jsx)(DiskSegment, { root: value, chosen: value === root2, label: value ? driveShortName(value) : t2("settings.diskAuto") }, value ?? "auto")) })
    ] });
  }

  function VibrationSegment({ level, chosen }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:vibration:${level}`, onPress: () => setVibrationLevel(level), style: { position: "relative", flex: level ? 1 : 2, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: level ? formatPercent2(level) : t2("settings.vibrationOff") }) })
    ] });
  }

  function VibrationLevel() {
    const t2 = useT();
    const level = useVibrationLevel();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.vibration") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: level ? formatPercent2(level) : t2("settings.vibrationOff") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.vibrationDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: LEVELS.map((value) => /* @__PURE__ */ (0, jsx)(VibrationSegment, { level: value, chosen: value === level }, value)) })
    ] });
  }

  // On or off for one setting, laid out like the PKG downloads row: two segments, the chosen one
  // on the accent, and the value written to settings.json the moment it is pressed.
  function OnOffSegment({ name, on, chosen, onPress }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: `settings:${name}:${on ? "on" : "off"}`, autoFocus: chosen, onPress, style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: t2(on ? "settings.on" : "settings.off") }) })
    ] });
  }

  function ToggleRow({ name, label, detail: detail2, on, onChange }) {
    const t2 = useT();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: label }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: t2(on ? "settings.on" : "settings.off") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: detail2 })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: [true, false].map((value) => /* @__PURE__ */ (0, jsx)(OnOffSegment, { name, on: value, chosen: value === on, onPress: () => onChange(value) }, String(value))) })
    ] });
  }

  function Music() {
    const t2 = useT();
    const on = useBgm();
    return /* @__PURE__ */ (0, jsx)(ToggleRow, { name: "music", label: t2("settings.music"), detail: t2("settings.musicDetail"), on, onChange: setBgm });
  }

  function LightBar() {
    const t2 = useT();
    const on = useLightBarEnabled();
    return /* @__PURE__ */ (0, jsx)(ToggleRow, { name: "lightbar", label: t2("settings.lightBar"), detail: t2("settings.lightBarDetail"), on, onChange: setLightBarEnabled });
  }

  // The debrid service (state/debrid-settings.js): Off or one of the four, laid out like the PKG row.
  // The first service or the fallback: Off + the four services for the first row, the other three
  // for the fallback (a fallback is always another service, never the same one twice).
  function DebridSegment({ provider, chosen, role = "primary" }) {
    const t2 = useT();
    const label = provider ? providerInfo(provider).name : t2("settings.debridOff");
    const key = role === "fallback" ? `settings:fallback-provider:${provider ?? "off"}` : `settings:debrid:${provider ?? "off"}`;
    const press = () => role === "fallback" ? setDebridFallbackProvider(provider) : setDebridProvider(provider);
    return /* @__PURE__ */ (0, jsxs)(View, { focusKey: key, autoFocus: chosen, onPress: press, style: { position: "relative", flex: 1, height: SEGMENT_H, borderRadius: RADIUS_PILL, backgroundColor: colors.surface2 }, children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      /* @__PURE__ */ (0, jsx)(motion.View, { initial: false, animate: { opacity: chosen ? 1 : 0 }, transition: { type: "tween", duration: 0.22, ease: EASE_OUT }, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.accent, borderRadius: RADIUS_PILL } }),
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center", justifyContent: "center" }, children: /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: chosen ? colors.accentFg : colors.muted, numberOfLines: 1 }, children: label }) })
    ] });
  }

  // The service row and, once one is chosen, its key: typed on the URL keyboard (onAskKey opens it),
  // pasted on a phone after scanning a QR (onAskPhone), or read from a padrino-debrid.txt on a USB
  // drive; then a check that asks the service whose key it is. The key is shown masked. Nothing
  // here downloads: the queue asks the service on its own (state/download-sources.js) once the key is set.
  // Under it the optional fallback service: a checkbox, another service, and its own key.
  function DebridService({ onAskKey, onAskPhone, status, setStatus }) {
    const t2 = useT();
    const { provider, key, fallback } = useDebridSettings();
    const info = provider ? providerInfo(provider) : null;
    const fallbackInfo = fallback.provider ? providerInfo(fallback.provider) : null;
    const fallbackChoices = DEBRID_PROVIDERS.filter((id) => id !== provider);
    const [checking, setChecking] = (0, useState)(null);
    const readUsb = () => {
      try {
        const found = importKeyFile(FileSystem, storageRoots().filter((root2) => root2 !== "/data"));
        if (!found) {
          setStatus({ kind: "error", text: t2("settings.debridKeyUsbNone") });
          playError();
          return;
        }
        setStatus({ kind: "ok", text: t2("settings.debridKeyUsbRead", { path: found.path }) });
        playNotify();
      } catch (error) {
        setStatus({ kind: "error", text: error.message });
        playError();
      }
    };
    const check = (role = "primary") => {
      const who = role === "fallback" ? fallbackInfo : info;
      if (checking || !who) return;
      setChecking(role);
      setStatus({ kind: "ok", text: t2("settings.debridChecking", { provider: who.name }) });
      debridResolver.check({ role }).then((account) => {
        const date = account.until ? formatDate2(account.until.slice(0, 10)) : null;
        const text = !account.premium ? t2("settings.debridFree", { provider: account.provider, user: account.user }) : date ? t2("settings.debridOk", { provider: account.provider, user: account.user, date }) : t2("settings.debridOkNoDate", { provider: account.provider, user: account.user });
        setStatus({ kind: account.premium ? "ok" : "error", text });
        (account.premium ? playNotify : playError)();
      }).catch((error) => {
        setStatus({ kind: "error", text: t2("settings.debridBad", { provider: who.name, error: error.message }) });
        playError();
      }).finally(() => setChecking(null));
    };
    const note = { fontFamily: "Inter-Regular", fontSize: 17, color: colors.muted, lineHeight: 24 };
    const hint = { fontFamily: "Inter-Regular", fontSize: 17, color: colors.subtle, lineHeight: 24 };
    return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14, paddingTop: 6, paddingBottom: 18 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 3 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, fontWeight: 600, color: colors.fg }, children: t2("settings.debrid") }),
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.accent, fontWeight: 600 }, children: info ? info.name : t2("settings.debridOff") })
        ] }),
        /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.debridDetail") })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: [null, ...DEBRID_PROVIDERS].map((value) => /* @__PURE__ */ (0, jsx)(DebridSegment, { provider: value, chosen: value === provider }, value ?? "off")) }),
      info ? /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 10, paddingTop: 8 }, children: [
        /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:debrid:key", onPress: () => onAskKey("primary"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridKey"), detail: key ? t2("settings.debridKeySet", { key: maskKey(key) }) : t2("settings.debridKeyUnset"), checked: Boolean(key) }) }),
        /* @__PURE__ */ (0, jsx)(Text, { style: note, children: t2("settings.debridKeyDetail", { site: info.site }) }),
        /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:debrid:phone", onPress: () => onAskPhone("primary"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridKeyPhone"), detail: t2("settings.debridKeyPhoneDetail"), checked: false }) }),
        /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:debrid:usb", onPress: readUsb, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridKeyUsb"), detail: t2("settings.debridKeyUsbDetail"), checked: false }) }),
        key ? /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:debrid:check", onPress: () => check("primary"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridCheck"), detail: t2("settings.debridCheckDetail", { provider: info.name }), checked: false }) }) : null,
        /* @__PURE__ */ (0, jsx)(Text, { style: hint, children: t2("settings.debridHosts", { hosts: info.domains.join(", ") }) }),
        /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 10, paddingTop: 14, marginTop: 4, borderTopWidth: 1, borderColor: HAIRLINE }, children: [
          /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:fallback:enable", onPress: () => setDebridFallbackEnabled(!fallback.enabled), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridFallback"), detail: t2("settings.debridFallbackDetail"), checked: fallback.enabled }) }),
          fallback.enabled ? /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 10, paddingTop: 4 }, children: [
            /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, color: colors.muted, lineHeight: 26 }, children: t2("settings.debridFallbackChoose") }),
            /* @__PURE__ */ (0, jsx)(View, { style: { flexDirection: "row", gap: 8 }, children: fallbackChoices.map((value) => /* @__PURE__ */ (0, jsx)(DebridSegment, { provider: value, chosen: value === fallback.provider, role: "fallback" }, value)) }),
            fallbackInfo ? /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 10, paddingTop: 4 }, children: [
              /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:fallback:key", onPress: () => onAskKey("fallback"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridKey"), detail: fallback.key ? t2("settings.debridKeySet", { key: maskKey(fallback.key) }) : t2("settings.debridKeyUnset"), checked: Boolean(fallback.key) }) }),
              /* @__PURE__ */ (0, jsx)(Text, { style: note, children: t2("settings.debridKeyDetail", { site: fallbackInfo.site }) }),
              /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:fallback:phone", onPress: () => onAskPhone("fallback"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridKeyPhone"), detail: t2("settings.debridKeyPhoneDetail"), checked: false }) }),
              fallback.key ? /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:fallback:check", onPress: () => check("fallback"), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.debridCheck"), detail: t2("settings.debridCheckDetail", { provider: fallbackInfo.name }), checked: false }) }) : null,
              /* @__PURE__ */ (0, jsx)(Text, { style: hint, children: t2("settings.debridHosts", { hosts: fallbackInfo.domains.join(", ") }) })
            ] }) : null
          ] }) : null
        ] })
      ] }) : null,
      info ? /* @__PURE__ */ (0, jsx)(StatusRow, { status }) : null
    ] });
  }

  function SectionLabel({ icon, title, detail: detail2 }) {
    const redesigned = useRedesign();
    const text = /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: 2 }, children: [
      /* @__PURE__ */ (0, jsx)(Text, { style: redesigned ? { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 700, color: colors.accent, letterSpacing: 2.2 } : { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 600, color: colors.subtle, letterSpacing: 1.5 }, children: title }),
      detail2 ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 17, color: colors.muted, lineHeight: 24 }, children: detail2 }) : null
    ] });
    return /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "flex-start", gap: 14, paddingTop: redesigned ? 26 : 20, paddingBottom: 8, ...(redesigned ? { marginTop: 8 } : null) }, children: [
      icon ? /* @__PURE__ */ (0, jsx)(Icon, { name: icon, size: 22, color: colors.accent }) : null,
      text
    ] });
  }

  function StatusRow({ status }) {
    if (!status) return null;
    return /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 10, paddingTop: 4, paddingBottom: 6 }, children: [
      /* @__PURE__ */ (0, jsx)(Icon, { name: status.kind === "error" ? "alert" : "circleCheck", size: 20, color: status.kind === "error" ? colors.warn : colors.ok }),
      /* @__PURE__ */ (0, jsx)(Text, { style: { flex: 1, fontFamily: "Inter-Regular", fontSize: 18, color: colors.muted, lineHeight: 26 }, children: status.text })
    ] });
  }

  function SettingsScreen({ onBack }) {
    const t2 = useT();
    const choice2 = languageChoice();
    const [category, setCategory] = (0, useState)("general");
    const [status, setStatus] = (0, useState)(null);
    const [view, setView] = (0, useState)("settings");
    const [armedReset, setArmedReset] = (0, useState)(false);
    // The most destructive press in the store is the only one that never gave its arming up again:
    // it stayed armed while the player browsed the other rows, so a single press much later was
    // enough to start over. Every other armed state here times out (downloads/DownloadRow.jsx) or
    // lets go on blur (ui/OptionsSheet.jsx); this one now does both (2026-12-18).
    (0, useEffect)(() => {
      if (!armedReset) return void 0;
      const timer = setTimeout(() => setArmedReset(false), ARM_RESET_MS);
      return () => clearTimeout(timer);
    }, [armedReset]);
    // The debrid key dialog, and the line under the key rows (a check's answer, a USB read).
    // askingKey / askingPhone hold "primary" or "fallback" while that service's dialog is open.
    const [askingKey, setAskingKey] = (0, useState)(null);
    const [askingPhone, setAskingPhone] = (0, useState)(null);
    const [debridStatus, setDebridStatus] = (0, useState)(null);
    const debrid = useDebridSettings();
    const redesigned = useRedesign();
    const { focusLater } = useNavActions();
    const wishlist = useWishlist();
    const recent = useRecent();
    const searches = useSearchHistory();
    const actions = useStoreActions();
    const pick2 = (code) => {
      chooseLanguage(code);
      onBack();
    };
    const exportNow = () => {
      try {
        const result = exportBackup({
          fs: FileSystem,
          roots: storageRoots(),
          data: { wishlist, recent, searches },
          now: Date.now()
        });
        setStatus({ kind: "ok", text: t2("backup.exported", { name: result.name }) });
        playNotify();
      } catch (error) {
        setStatus({ kind: "error", text: t2("backup.exportFailed", { error: error.message }) });
        playError();
      }
    };
    const openReport = () => {
      try {
        if (!Linking.openURL(REPORT_URL)) throw new Error("the browser did not open");
        playNotify();
      } catch {
        setStatus({ kind: "error", text: t2("settings.reportFailed") });
      }
    };
    const applyImport = (parsed) => {
      if (parsed.wishlist) actions.replaceWishlist(parsed.wishlist);
      if (parsed.recent) replaceRecent(parsed.recent);
      if (parsed.searches) replaceSearches(parsed.searches);
    };
    const back2 = () => {
      if (view === "backup") {
        setView("settings");
        return true;
      }
      onBack();
      return true;
    };
    const CATEGORIES = [
      { key: "general", icon: "download", label: t2("settings.downloads") },
      { key: "language", icon: "languages", label: t2("language.title") },
      { key: "data", icon: "hardDrive", label: t2("settings.data") }
    ];
    const general = /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 4 }, children: [
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SpeedLimit, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SpeedUnit, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(ConnectionsPick, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(DiskForDownloads, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(DeletePackages, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(DeleteOriginal, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(AfterDownload, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(PkgMode, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(AutoPowerOff, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(PhoneControl, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SectionLabel, { title: t2("settings.debridSection") }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(DebridService, { status: debridStatus, setStatus: setDebridStatus, onAskKey: (role) => {
        setDebridStatus(null);
        setAskingKey(role || "primary");
      }, onAskPhone: (role) => {
        setDebridStatus(null);
        setAskingPhone(role || "primary");
      } }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SectionLabel, { title: t2("settings.controller") }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(VibrationLevel, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(LightBar, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SectionLabel, { title: t2("settings.sound") }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(Music, {}) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SectionLabel, { title: t2("settings.appearance") }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(RedesignPick, {}) }),
      redesigned ? null : /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(ThemePick, {}) })
    ] });
    const language = /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 4 }, children: [
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(LanguageRow, { code: "system", name: t2("language.system"), detail: nameOf(systemLocale()), checked: choice2 === null, onPress: () => pick2(null) }) }),
      LOCALES.map(
        ({ code, name }) => /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(LanguageRow, { code, name, detail: t2(`language.name.${code}`), checked: choice2 === code, onPress: () => pick2(code) }) }, code)
      )
    ] });
    // What the store can put right by itself: partial files of downloads that are gone, state the
    // reader had to move aside. Ownership comes from the queue, so a download in progress keeps its
    // files however old they are (state/repair.js).
    const scanDirs = () => storageRoots().flatMap((root) =>
      ["downloads/files", "downloads/packages", "downloads/extracted"].map((sub) => `${root}/${sub}`));
    // Where a split download stages its parts before they are assembled (state/repair.js): not in
    // the folders above, so a sweep that knew only those left every dead set behind.
    const scanSets = () => storageRoots().map((root) => `${root}/downloads/sets`);
    // The queue itself and its own list. Not a snapshot: a copy would swallow the jobs a repair or a
    // reset takes out of it, which is why both used to be called with `jobs: []` and did half of
    // nothing. The queue object is handed over so a reset can let the queue write its own file
    // (state/reset.js) instead of taking it out from under it.
    const queueOf = () => {
      try {
        return downloadQueue();
      } catch {
        return null;
      }
    };
    const queueJobs = () => queueOf()?.jobs() ?? [];
    const ownedPaths = () => {
      try {
        return downloadQueue().snapshot().flatMap((job) =>
          [job.artifact?.destination, job.downloadDestination].filter(Boolean));
      } catch {
        return [];
      }
    };
    const stateDirOf = () => `${storageRoots()[0]}/padrino-store`;
    const runRepair = async () => {
      try {
        const done = await repair({ fs: FileSystem, dirs: scanDirs(), sets: scanSets(), owned: ownedPaths(), jobs: queueJobs(), stateDir: stateDirOf() });
        if (done.any) {
          setStatus({ kind: "ok", text: t2("settings.repairDone", { count: String(done.removed.length), size: formatBytes(done.freedBytes) }) });
          playNotify();
        } else {
          setStatus({ kind: "ok", text: t2("settings.repairNothing") });
          playNotify();
        }
      } catch (error) {
        setStatus({ kind: "error", text: t2("backup.exportFailed", { error: error.message }) });
        playError();
      }
    };
    // Two presses: the first only says what a reset keeps, the second does it.
    const startOver = async () => {
      if (!armedReset) {
        setArmedReset(true);
        setStatus({ kind: "ok", text: t2("settings.resetConfirm") });
        return;
      }
      setArmedReset(false);
      try {
        const done = await reset({ fs: FileSystem, dirs: scanDirs(), sets: scanSets(), owned: ownedPaths(), jobs: queueJobs(), queue: queueOf(), stateDir: stateDirOf(), now: Date.now() });
        setStatus({ kind: "ok", text: t2("settings.resetDone", { count: String(done.removed) }) });
        playNotify();
      } catch (error) {
        setStatus({ kind: "error", text: t2("backup.exportFailed", { error: error.message }) });
        playError();
      }
    };
    const data = /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 4 }, children: [
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(SectionLabel, { icon: "hardDrive", title: t2("settings.data"), detail: t2("settings.dataDetail") }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(StatusRow, { status }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:export", onPress: exportNow, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("backup.export"), detail: t2("backup.exportDetail"), checked: false }) }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:import", onPress: () => {
        setStatus(null);
        setView("backup");
      }, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("backup.import"), detail: t2("backup.importDetail"), checked: false }) }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:report", onPress: openReport, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.reportBrokenLink"), detail: t2("settings.reportBrokenLinkDetail"), checked: false }) }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:repair", onPress: runRepair, children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.repair"), detail: t2("settings.repairDetail"), checked: false }) }) }),
      /* @__PURE__ */ (0, jsx)(View, { children: /* @__PURE__ */ (0, jsx)(FlatRow, { focusKey: "settings:startover", armed: armedReset, onPress: startOver, onBlur: () => setArmedReset(false), children: /* @__PURE__ */ (0, jsx)(LanguageFace, { name: t2("settings.reset"), detail: t2("settings.resetDetail"), checked: false }) }) })
    ] });
    const keyRole = askingKey;
    const keyProviderId = keyRole === "fallback" ? debrid.fallback?.provider : debrid.provider;
    const phoneRole = askingPhone;
    const phoneProviderId = phoneRole === "fallback" ? debrid.fallback?.provider : debrid.provider;
    const detail2 = view === "backup" ? /* @__PURE__ */ (0, jsx)(BackupList, { onImport: applyImport, onBack: () => setView("settings") }) : category === "general" ? general : category === "language" ? language : data;
    return /* @__PURE__ */ (0, jsx)(FocusScope, { autoFocus: true, onBack: back2, onAction: () => true, children: /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1 }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "flex-end", paddingHorizontal: GUTTER, paddingTop: redesigned ? 30 : 40, paddingBottom: redesigned ? 24 : 20 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: redesigned ? 8 : 4 }, children: [
          redesigned ? /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 12 }, children: [
            /* @__PURE__ */ (0, jsx)(View, { style: { width: 28, height: 3, backgroundColor: colors.accent } }),
            /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "JetBrainsMono-Regular", fontSize: 16, fontWeight: 700, color: colors.accent, letterSpacing: 1.8 }, children: "PADRINO / SETTINGS" })
          ] }) : null,
          /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 14 }, children: [
            redesigned ? null : /* @__PURE__ */ (0, jsx)(Icon, { name: "settings", size: 22, color: colors.accent }),
            /* @__PURE__ */ (0, jsx)(Text, { style: redesigned ? { fontFamily: "Inter-Regular", fontSize: 54, fontWeight: 700, color: colors.fg, lineHeight: 62, letterSpacing: -1.6 } : { fontFamily: "Inter-Regular", fontSize: 36, fontWeight: 600, color: colors.fg, lineHeight: 48, letterSpacing: -1 }, children: t2("settings.title") })
          ] }),
          /* @__PURE__ */ (0, jsx)(Text, { style: redesigned ? { fontFamily: "Inter-Regular", fontSize: 20, color: colors.muted, lineHeight: 28 } : { fontFamily: "Inter-Regular", fontSize: 20, color: colors.subtle, lineHeight: 28 }, children: view === "backup" ? t2("backup.title") : t2("settings.subtitle") })
        ] })
      ] }),
      /* @__PURE__ */ (0, jsx)(View, { style: { height: 1, marginHorizontal: GUTTER, backgroundColor: HAIRLINE } }),
      /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, flexDirection: "row", paddingHorizontal: GUTTER, paddingTop: redesigned ? 26 : 20, paddingBottom: redesigned ? 24 : 0 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: { width: redesigned ? 280 : 320, gap: 4 }, children: CATEGORIES.map(
          (item, index) => /* @__PURE__ */ (0, jsx)(
            CategoryRow,
            {
              icon: item.icon,
              label: item.label,
              index,
              current: category === item.key && view === "settings",
              focusKey: `settings-cat:${item.key}`,
              autoFocus: item.key === "general" && view === "settings",
              onPress: () => {
                setCategory(item.key);
                setView("settings");
              }
            },
            item.key
          )
        ) }),
        redesigned ? /* @__PURE__ */ (0, jsx)(View, { style: { width: 28 } }) : /* @__PURE__ */ (0, jsx)(View, { style: { width: 1, backgroundColor: HAIRLINE, marginRight: 36 } }),
        redesigned
          ? /* @__PURE__ */ (0, jsx)(View, { style: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: HAIRLINE, borderRadius: RADIUS_CARD, paddingHorizontal: 26, paddingTop: 2, paddingBottom: 2, overflow: "hidden" }, children: /* @__PURE__ */ (0, jsx)(ScrollView, { style: { flex: 1 }, children: detail2 }) })
          : /* @__PURE__ */ (0, jsx)(ScrollView, { style: { flex: 1 }, children: detail2 })
      ] }),
      /* @__PURE__ */ (0, jsx)(ButtonHints, { hints: SETTINGS_HINTS }),
      keyRole && keyProviderId ? /* @__PURE__ */ (0, jsx)(URLDialog, {
        title: t2("settings.debridKeyTitle", { provider: providerInfo(keyProviderId).name }),
        detail: t2("settings.debridKeyHint"),
        initial: keyRole === "fallback" ? debrid.fallback.key : debrid.key,
        confirmLabel: t2("settings.debridKeyConfirm"),
        submit: (value) => keyRole === "fallback" ? setDebridFallbackKey(value) : setDebridKey(value),
        onClose: () => {
          setAskingKey(null);
          focusLater(keyRole === "fallback" ? "settings:fallback:key" : "settings:debrid:key");
        }
      }) : null,
      phoneRole && phoneProviderId ? /* @__PURE__ */ (0, jsx)(PhoneKeyDialog, { role: phoneRole, onClose: () => {
        setAskingPhone(null);
        focusLater(phoneRole === "fallback" ? "settings:fallback:phone" : "settings:debrid:phone");
      } }) : null
    ] }) });
  }

export { SettingsScreen };
