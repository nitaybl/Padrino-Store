// reconstructed from the esbuild bundle in eboot.bin

import '../assets/Inter-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { useLocale } from '../i18n/index.js';
import { HINT, useHints } from './Legend.jsx';
import { EASE_OUT } from './ease.js';
import { FocusScope, ScrollView, Text, View, motion } from '@ps5-react/core';
import { colors } from './colors.js';
import { isRedesign } from '../state/ui-mode.js';

  var enter = { type: "tween", duration: 0.28, ease: EASE_OUT };
  var panel = (rtl, redesigned) => ({ position: "absolute", top: 0, bottom: 0, [rtl ? "left" : "right"]: 0, [rtl ? "borderRightWidth" : "borderLeftWidth"]: redesigned ? 2 : 1, borderColor: redesigned ? colors.accent : colors.accent + "33", backgroundColor: colors.canvas });
  var HINTS2 = [HINT.select, HINT.close];
  function SheetPanel({ style, children, initial, animate, exit, ...animation }) {
    const { rtl } = useLocale();
    const redesigned = isRedesign();
    const mirror = (values) => rtl && values?.x ? { ...values, x: -values.x } : values;
    return /* @__PURE__ */ (0, jsxs)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: [
      /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: colors.canvas + (redesigned ? "e6" : "cc") } }),
      /* @__PURE__ */ (0, jsx)(
        motion.View,
        {
          style: [panel(rtl, redesigned), style],
          initial: mirror(initial),
          animate: mirror(animate),
          exit: mirror(exit),
          ...animation,
          children
        }
      )
    ] });
  }
  function SideSheet({ title, subtitle, onClose, children }) {
    useHints(HINTS2);
    const redesigned = isRedesign();
    return /* @__PURE__ */ (0, jsx)(FocusScope, { trap: true, autoFocus: true, onBack: () => {
      onClose();
      return true;
    }, onAction: () => true, children: /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 50 }, children: /* @__PURE__ */ (0, jsxs)(
      SheetPanel,
      {
        style: { width: redesigned ? 860 : 810, gap: 30, paddingHorizontal: redesigned ? 32 : 36, paddingTop: redesigned ? 36 : 42, paddingBottom: 72 },
        initial: { opacity: 0, x: 48 },
        animate: { opacity: 1, x: 0 },
        transition: enter,
        children: [
          /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 6, paddingHorizontal: 18 }, children: [
            redesigned ? /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 2 }, children: [
              /* @__PURE__ */ (0, jsx)(View, { style: { width: 22, height: 3, backgroundColor: colors.accent } }),
              /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 16, fontWeight: 700, color: colors.accent, letterSpacing: 2 }, children: "PADRINO" })
            ] }) : null,
            /* @__PURE__ */ (0, jsx)(Text, { style: redesigned ? { fontFamily: "Inter-Regular", fontSize: 36, fontWeight: 700, color: colors.fg, lineHeight: 46, letterSpacing: -1 } : { fontFamily: "Inter-Regular", fontSize: 30, fontWeight: 600, color: colors.fg, lineHeight: 42, letterSpacing: -0.75 }, children: title }),
            subtitle ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 21, color: colors.muted, numberOfLines: 1, ellipsizeMode: "tail", lineHeight: 30 }, children: subtitle }) : null
          ] }),
          /* @__PURE__ */ (0, jsx)(ScrollView, { style: { flex: 1 }, children })
        ]
      }
    ) }) });
  }

export { SheetPanel, SideSheet };
