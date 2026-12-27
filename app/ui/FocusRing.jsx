import { jsx, jsxs } from 'react/jsx-runtime';
import { useEffect } from 'react';
import { Animated, Easing, View, motion, useAnimatedValue, useIsFocused } from '@ps5-react/core';
import { px } from './scale.js';
import { colors } from './colors.js';
import { isRedesign } from '../state/ui-mode.js';

  var SHINE_MS2 = 6e3;
  // The animated shine border (classic look): built at draw time so a theme/accent change recolours
  // it too. The redesign draws a flat, crisp accent frame instead (see ShineBorder).
  function shineBorder(width, radius) {
    return {
      type: "radial",
      width,
      size: 3,
      stops: [
        { color: colors.accent + "00", offset: 0.25 },
        { color: colors.accentBright + "dd", offset: 0.5 },
        { color: colors.accent + "00", offset: 0.75 }
      ]
    };
  }
  var fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { type: "tween", duration: 0.3, ease: [0, 0, 0.2, 1] }
  };
  var breathe = {
    initial: { opacity: 0.4 },
    animate: { opacity: 1 },
    transition: { type: "tween", duration: 2.8, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }
  };
  function radiusOf(round, redesigned) {
    if (round === "full") return 999;
    if (redesigned) return round === "lg" || round === "xl" || round === "2xl" ? 6 : 4;
    return RING_RADIUS[round] ?? 10;
  }
  var RING_RADIUS = { full: 999, lg: 12, md: 10 };
  function ShineBorder({ radius }) {
    const angle = (0, useAnimatedValue)(0);
    const redesigned = isRedesign();
    (0, useEffect)(() => {
      if (redesigned) return void 0;
      const run = Animated.loop(Animated.timing(angle, { toValue: 360, duration: SHINE_MS2, easing: Easing.linear }));
      run.start();
      return () => run.stop();
    }, [redesigned]);
    if (redesigned) {
      return /* @__PURE__ */ (0, jsx)(motion.View, { ...fade, pointerEvents: "none", style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: px(radius), borderWidth: px(2), borderColor: colors.accent } }) });
    }
    return /* @__PURE__ */ (0, jsx)(motion.View, { ...fade, pointerEvents: "none", style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: /* @__PURE__ */ (0, jsx)(Animated.View, { style: [{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, { borderRadius: px(radius), borderGradient: shineBorder(px(1.5), px(radius)), borderGradientAngle: angle }] }) });
  }
  function Glow({ radius }) {
    const ring2 = (offset, color) => ({
      position: "absolute",
      left: -px(offset),
      top: -px(offset),
      right: -px(offset),
      bottom: -px(offset),
      borderRadius: px(radius + offset),
      borderWidth: px(3),
      borderColor: color
    });
    return /* @__PURE__ */ (0, jsxs)(motion.View, { ...breathe, style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: [
      /* @__PURE__ */ (0, jsx)(View, { style: ring2(3, colors.accent + "59") }),
      /* @__PURE__ */ (0, jsx)(View, { style: ring2(6, colors.accent + "21") })
    ] });
  }
  function FocusRing({ round = "md", halo = false, radius }) {
    const focused = useIsFocused();
    const redesigned = isRedesign();
    if (!focused) return null;
    // Redesign: one crisp accent frame whether or not the caller asked for a halo.
    if (halo && !redesigned) return /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }, children: /* @__PURE__ */ (0, jsx)(Glow, { radius: radius ?? radiusOf(round, false) }) });
    const inset = redesigned ? 5 : 7;
    return /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: -inset, right: -inset, bottom: -inset, left: -inset }, children: /* @__PURE__ */ (0, jsx)(ShineBorder, { radius: radius ?? radiusOf(round, redesigned) }) });
  }
  function FocusFrame({ round = "lg" }) {
    const focused = useIsFocused();
    if (!focused) return null;
    const redesigned = isRedesign();
    return /* @__PURE__ */ (0, jsx)(ShineBorder, { radius: redesigned ? radiusOf(round, true) : round === "2xl" ? 16 : round === "xl" ? 12 : 8 });
  }

export { FocusFrame, FocusRing, ShineBorder };
