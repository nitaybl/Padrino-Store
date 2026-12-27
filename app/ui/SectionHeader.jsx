// reconstructed from the esbuild bundle in eboot.bin

import '../assets/Inter-Regular.ttf';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { useT } from '../i18n/index.js';
import { FocusRing } from './FocusRing.jsx';
import { Icon } from './Icon.jsx';
import { colors } from './colors.js';
import { isRedesign } from '../state/ui-mode.js';
import { Text, View, useIsFocused } from '@ps5-react/core';

  function SeeAll() {
    const t2 = useT();
    const focused = useIsFocused();
    const redesigned = isRedesign();
    return /* @__PURE__ */ (0, jsxs)(Fragment, { children: [
      /* @__PURE__ */ (0, jsx)(FocusRing, {}),
      /* @__PURE__ */ (0, jsx)(Text, { focused, style: [redesigned ? { fontFamily: "Inter-Regular", fontSize: 17, fontWeight: 600, letterSpacing: 0.8, color: colors.muted, lineHeight: 30 } : { fontFamily: "Inter-Regular", fontSize: 21, color: colors.muted, lineHeight: 30 }, focused ? { color: colors.fg } : null], children: t2("common.seeAll") }),
      /* @__PURE__ */ (0, jsx)(Icon, { name: "chevronRight", color: focused ? colors.fg : colors.muted })
    ] });
  }
  function SectionHeader({ title, onSeeAll, focusKey, nextFocusUp }) {
    const redesigned = isRedesign();
    return /* @__PURE__ */ (0, jsxs)(View, { style: { marginBottom: redesigned ? 20 : 24, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between" }, children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: redesigned ? 16 : 12 }, children: [
        redesigned ? /* @__PURE__ */ (0, jsx)(View, { style: { width: 26, height: 3, backgroundColor: colors.accent } }) : /* @__PURE__ */ (0, jsx)(View, { style: { width: 4, height: 26, borderRadius: 14999, backgroundColor: colors.accent } }),
        /* @__PURE__ */ (0, jsx)(Text, { style: redesigned ? { fontFamily: "Inter-Regular", fontSize: 34, fontWeight: 700, color: colors.fg, lineHeight: 44, letterSpacing: -0.6 } : { fontFamily: "Inter-Regular", fontSize: 30, fontWeight: 600, color: colors.fg, lineHeight: 42, letterSpacing: -0.75 }, children: title })
      ] }),
      onSeeAll && /* @__PURE__ */ (0, jsx)(View, { onPress: onSeeAll, focusKey, nextFocusUp, style: { flexDirection: "row", alignItems: "center", gap: 3, borderRadius: 6 }, children: /* @__PURE__ */ (0, jsx)(SeeAll, {}) })
    ] });
  }

export { SectionHeader };
