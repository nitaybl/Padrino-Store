// Padrino Store — navigation shell: the classic icon rail sidebar (88px, flyout labels) or, with
// the redesign switched on, a full-width top navigation bar with labelled items.
// MODIFIED: settings opens as a full screen (SettingsScreen), not a SideSheet.
// MODIFIED: state/ui-mode.js redesign renders the top bar; the classic rail is unchanged.

import '../assets/Inter-Regular.ttf';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { useRef } from 'react';
import { focusEnd, useLocale, useT } from '../i18n/index.js';
import { getGame } from '../state/catalog.js';
import { useIsImmersive, useNavActions, useNavState } from '../state/nav.jsx';
import { useWishlist } from '../state/store.jsx';
import { useRedesign } from '../state/ui-mode.js';
import { DownloadToast } from './DownloadToast.jsx';
import { DownloadsBadge } from './DownloadsBadge.jsx';
import { FocusRing } from './FocusRing.jsx';
import { Icon } from './Icon.jsx';
import { Logo } from './Logo.jsx';
import { NavItem } from './NavItem.jsx';
import { useSections } from './useSections.js';
import { colors } from './colors.js';
import { HAIRLINE, RADIUS_CARD, SIDEBAR_W, TOPBAR_H } from './tokens.js';
import { FocusScope, Text, View, useIsFocused } from '@ps5-react/core';

  var BADGE = /* @__PURE__ */ (0, jsx)(DownloadsBadge, {});
  // One labelled tab of the redesign's top bar: icon + label, a hairline underline on the current
  // section and a surface block on focus.
  function TopNavItem({ label, icon, current = false, children, ...rest2 }) {
    const focused = useIsFocused();
    return /* @__PURE__ */ (0, jsxs)(View, { ...rest2, style: (_state) => [
      { position: "relative", height: 48, flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 11, borderRadius: RADIUS_CARD },
      _state.focused ? { backgroundColor: colors.surface2 } : null
    ], children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
      icon ? /* @__PURE__ */ (0, jsx)(Icon, { name: icon, size: 17, color: current ? colors.accent : focused ? colors.fg : colors.muted }) : null,
      /* @__PURE__ */ (0, jsx)(Text, { numberOfLines: 1, style: { flexShrink: 1, fontFamily: "Inter-Regular", fontSize: 17, fontWeight: current ? 700 : 500, color: current || focused ? colors.fg : colors.muted, letterSpacing: 0.1 }, children: label }),
      children,
      current ? /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", left: 11, right: 11, bottom: 0, height: 3, backgroundColor: colors.accent } }) : null
    ] });
  }
  function Sidebar({ children }) {
    const t2 = useT();
    const { rtl } = useLocale();
    const { section, on, preview, step, keyOf } = useSections();
    const wishlist = useWishlist();
    const favorites = wishlist.filter((id) => getGame(id)).length;
    const nav = useNavActions();
    const { top } = useNavState();
    const immersive = useIsImmersive();
    const redesigned = useRedesign();
    const down = top.name === "browse" ? "page" : "screen";
    const toastAction = (0, useRef)(null);
    const into = focusEnd(rtl, down);
    const onAction = (action) => {
      if (action === "r2" && toastAction.current) {
        toastAction.current();
        return true;
      }
      if (action !== "l1" && action !== "r1") return false;
      step(action === "r1");
      return true;
    };
    const onBack = () => {
      if (!nav.pop()) nav.focusLater("spotlight:cta");
      return true;
    };
    const side = rtl ? { right: 0 } : { left: 0 };
    const hover = (name) => ({ onFocus: () => preview(name) });
    if (redesigned) {
      // The redesign: one full-width top bar instead of the left rail. The brand leads, the store
      // sections sit in the middle, Settings closes the row on the far side.
      const tab = (name, icon, label, onPress, extra = {}) => /* @__PURE__ */ (0, jsx)(TopNavItem, { focusKey: keyOf(name), icon, label, current: section === name, onPress, ...into, ...extra }, name);
      return /* @__PURE__ */ (0, jsxs)(FocusScope, { onAction, onBack, children: [
        children,
        /* @__PURE__ */ (0, jsx)(DownloadToast, { actionRef: toastAction }),
        /* @__PURE__ */ (0, jsx)(View, { style: [{ position: "absolute", top: 0, left: 0, right: 0, height: TOPBAR_H, zIndex: 40, backgroundColor: colors.rail, borderBottomWidth: 1, borderColor: HAIRLINE, paddingHorizontal: 40 }, immersive ? { display: "none" } : null], children: /* @__PURE__ */ (0, jsx)(FocusScope, { focusKey: "topbar", inert: immersive, children: /* @__PURE__ */ (0, jsxs)(View, { style: { height: TOPBAR_H, flexDirection: "row", alignItems: "center", gap: 20 }, children: [
          /* @__PURE__ */ (0, jsxs)(View, { focusKey: "nav:home", onPress: on.discover, ...into, onFocus: () => preview("discover"), style: { position: "relative", flexDirection: "row", alignItems: "center", gap: 12, paddingRight: 16, borderRadius: RADIUS_CARD }, children: [
            /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
            /* @__PURE__ */ (0, jsx)(Logo, { compact: true, size: 30 }),
            /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, fontWeight: 700, color: colors.fg, letterSpacing: 3.2, lineHeight: 28 }, children: "PADRINO" }),
            /* @__PURE__ */ (0, jsx)(View, { style: { width: 6, height: 6, marginLeft: 2, backgroundColor: colors.accent } })
          ] }),
          /* @__PURE__ */ (0, jsx)(View, { style: { width: 1, height: 34, marginRight: 4, backgroundColor: HAIRLINE } }),
          /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, flexDirection: "row", alignItems: "center", gap: 3 }, children: [
            tab("search", "search", t2("nav.search"), on.search),
            tab("discover", "globe", t2("nav.discover"), on.discover, hover("discover")),
            tab("catalog", "list", t2("nav.browse"), () => nav.home("catalog:sort"), hover("catalog")),
            tab("top", "star", t2("nav.top"), on.top, hover("top")),
            tab("homebrew", "cpu", t2("nav.homebrew"), on.homebrew),
            tab("favorites", "heart", t2("nav.favorites"), on.favorites, { ...hover("favorites"), children: favorites ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 700, color: colors.accent }, children: String(favorites) }) : null }),
            /* @__PURE__ */ (0, jsx)(View, { style: { width: 1, height: 26, marginHorizontal: 8, backgroundColor: HAIRLINE } }),
            tab("downloads", "download", t2("downloads.title"), on.downloads, { children: BADGE }),
            tab("files", "folder", t2("nav.files"), on.files),
            tab("compress", "layers", t2("nav.compress"), on.compress)
          ] }),
          /* @__PURE__ */ (0, jsx)(TopNavItem, { focusKey: "nav:settings", icon: "settings", label: t2("settings.title"), current: top.name === "settings", onPress: () => nav.push({ name: "settings" }, "nav:settings"), ...into })
        ] }) }) })
      ] });
    }
    return /* @__PURE__ */ (0, jsxs)(FocusScope, { onAction, onBack, children: [
      children,
      /* @__PURE__ */ (0, jsx)(DownloadToast, { actionRef: toastAction }),
      /* @__PURE__ */ (0, jsx)(View, { style: [immersive ? { display: "none" } : null, { position: "absolute", top: 0, bottom: 0, width: SIDEBAR_W, zIndex: 40, backgroundColor: colors.rail }, side], children: /* @__PURE__ */ (0, jsx)(FocusScope, { focusKey: "sidebar", inert: immersive, children: /* @__PURE__ */ (0, jsxs)(View, { style: { width: SIDEBAR_W, height: 1080, paddingTop: 24, paddingBottom: 24, alignItems: "center", gap: 6 }, children: [
        /* @__PURE__ */ (0, jsx)(View, { focusKey: "nav:home", onPress: on.discover, ...into, onFocus: () => preview("discover"), style: { position: "relative", marginBottom: 12 }, children: /* @__PURE__ */ (0, jsxs)(View, { style: { alignItems: "center", justifyContent: "center", width: 52, height: 52, borderRadius: 14, backgroundColor: colors.surface }, children: [
          /* @__PURE__ */ (0, jsx)(FocusRing, { round: "md" }),
          /* @__PURE__ */ (0, jsx)(Logo, { compact: true })
        ] }) }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("search"), icon: "search", label: t2("nav.search"), current: section === "search", onPress: on.search, ...into }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("discover"), icon: "globe", label: t2("nav.discover"), current: section === "discover", onPress: on.discover, ...into, ...hover("discover") }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("catalog"), icon: "list", label: t2("nav.browse"), current: section === "catalog", onPress: () => nav.home("catalog:sort"), ...into, ...hover("catalog") }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("top"), icon: "star", label: t2("nav.top"), current: section === "top", onPress: on.top, ...into, ...hover("top") }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("homebrew"), icon: "cpu", label: t2("nav.homebrew"), current: section === "homebrew", onPress: on.homebrew, ...into }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("favorites"), icon: "heart", label: t2("nav.favorites"), current: section === "favorites", onPress: on.favorites, ...into, ...hover("favorites"), children: favorites ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 19, fontWeight: 600, color: colors.accent }, children: String(favorites) }) : null }),
        /* @__PURE__ */ (0, jsx)(View, { style: { height: 1, width: 40, marginVertical: 8, backgroundColor: HAIRLINE } }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("downloads"), icon: "download", label: t2("downloads.title"), current: section === "downloads", onPress: on.downloads, ...into, children: BADGE }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("files"), icon: "folder", label: t2("nav.files"), current: section === "files", onPress: on.files, ...into }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: keyOf("compress"), icon: "layers", label: t2("nav.compress"), current: section === "compress", onPress: on.compress, ...into }),
        /* @__PURE__ */ (0, jsx)(View, { style: { flex: 1 } }),
        /* @__PURE__ */ (0, jsx)(NavItem, { focusKey: "nav:settings", icon: "settings", label: t2("settings.title"), current: top.name === "settings", onPress: () => nav.push({ name: "settings" }, "nav:settings"), ...into })
      ] }) }) })
    ] });
  }

export { Sidebar, SIDEBAR_W };
