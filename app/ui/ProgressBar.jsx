// reconstructed from the esbuild bundle in eboot.bin
// MODIFIED: a bar without `width` stretches to its parent's width (the download row); fixed-width
// bars keep their slide, in logical units (motion x is scaled by the runtime, see ui/progress.js).

import { jsx } from 'react/jsx-runtime';
import { useLocale } from '../i18n/index.js';
import { px } from './scale.js';
import { clampFraction, fillShift, fillWidth } from './progress.js';
import { View, motion } from '@ps5-react/core';
import { colors } from './colors.js';

  var glide = { type: "tween", duration: 0.05, ease: "linear" };
  function ProgressBar({ fraction, width, height = 6, active: active2 }) {
    const { rtl } = useLocale();
    const f = clampFraction(fraction);
    const fill = active2 ? colors.accent : colors.subtle;
    // The unfilled rail was surface2, nearly the card's own color in Emerald/Midnight; surface3
    // makes the whole track visible so the bar reads as one full-width track.
    const rail = colors.surface3 || colors.surface2;
    if (width == null) {
      return /* @__PURE__ */ (0, jsx)(View, { style: { height, alignSelf: "stretch", overflow: "hidden", borderRadius: 14999, backgroundColor: rail }, children: /* @__PURE__ */ (0, jsx)(View, {
        style: [{ height: "100%", width: fillWidth(f), backgroundColor: fill }, rtl ? { alignSelf: "flex-end" } : null]
      }) });
    }
    return /* @__PURE__ */ (0, jsx)(View, { style: [{ height, overflow: "hidden", borderRadius: 14999, backgroundColor: rail }, { width: px(width) }], children: /* @__PURE__ */ (0, jsx)(
      motion.View,
      {
        style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: fill },
        initial: false,
        // motion x is logical layout px (the runtime multiplies it by the screen scale), so the fill
        // slides by `width`, not px(width): px(width) would move it 1.5x too far at 1080p.
        animate: { x: (rtl ? 1 : -1) * fillShift(f, width) },
        transition: glide
      }
    ) });
  }

export { ProgressBar, glide };
