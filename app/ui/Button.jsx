import '../assets/Inter-Regular.ttf';
import { Fragment, jsx, jsxs } from 'react/jsx-runtime';
import { FocusRing } from './FocusRing.jsx';
import { Icon } from './Icon.jsx';
import { colors } from './colors.js';
import { isRedesign } from '../state/ui-mode.js';
import { Text, motion, useIsFocused } from '@ps5-react/core';

  // Every colour here is read at draw time (colors is rewritten in place by themes and the redesign
  // palette), so a theme or mode switch recolours the buttons with the rest of the screen.
  var BASE = { flexDirection: "row", flexShrink: 0, alignItems: "center", justifyContent: "center", gap: 12 };
  var SIZE2 = { sm: { height: 48, paddingHorizontal: 18 }, md: { height: 60, paddingHorizontal: 24 }, lg: { height: 72, paddingHorizontal: 30 }, icon: { width: 60, height: 60 } };
  var SIZE_STUDIO = { sm: { height: 44, paddingHorizontal: 16 }, md: { height: 54, paddingHorizontal: 22 }, lg: { height: 62, paddingHorizontal: 28 }, icon: { width: 54, height: 54 } };
  function boxOf(variant, redesigned) {
    if (variant === "primary") return { backgroundColor: colors.accent };
    if (variant === "secondary") return { backgroundColor: colors.surface2 };
    // Over light art a bare line vanishes: the translucent fill keeps the button readable anywhere.
    if (variant === "outline") return redesigned
      ? { borderWidth: 1, borderColor: colors.fg + "4d", backgroundColor: colors.canvas + "b3" }
      : { borderWidth: 1, borderColor: colors.accent + "66", backgroundColor: colors.canvas + "99" };
    return null;
  }
  function focusedBoxOf(variant, redesigned) {
    if (variant === "primary") return { backgroundColor: colors.accentBright };
    if (variant === "secondary") return { backgroundColor: colors.surface3 };
    if (variant === "outline") return redesigned ? { backgroundColor: colors.fg, borderColor: colors.fg } : { backgroundColor: colors.surface };
    return null;
  }
  var press2 = { scale: 0.96 };
  var pressMotion = { type: "tween", duration: 0.12, ease: "easeOut" };
  function ink(variant, focused, redesigned) {
    if (variant === "primary") return colors.accentFg;
    if (redesigned && variant === "outline" && focused) return colors.canvas;
    if (variant === "ghost" && !focused) return colors.muted;
    return colors.fg;
  }
  function Content({ variant, size, label, icon, iconFill }) {
    const focused = useIsFocused();
    const redesigned = isRedesign();
    const color = ink(variant, focused, redesigned);
    const fontSize = redesigned ? size === "sm" ? 18 : size === "lg" ? 22 : 20 : size === "lg" ? 23 : 21;
    const lineHeight = redesigned ? fontSize + 8 : size === "lg" ? void 0 : 30;
    return /* @__PURE__ */ (0, jsxs)(Fragment, { children: [
      icon && /* @__PURE__ */ (0, jsx)(Icon, { name: icon, size: size === "icon" ? 20 : 16, color, fill: iconFill ? color : "none" }),
      label && /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize, lineHeight, fontWeight: redesigned ? 600 : void 0, letterSpacing: redesigned ? 0.2 : void 0, color: focused && variant === "ghost" ? colors.fg : color }, children: label })
    ] });
  }
  // `halo: false` gives a primary button the plain ring the page's other buttons have.
  function Button2({ variant = "secondary", size = "md", label, icon, iconFill, children, onPress, style, halo = true, ...rest2 }) {
    const redesigned = isRedesign();
    const base = { ...BASE, borderRadius: redesigned ? 4 : 12 };
    const sizes = redesigned ? SIZE_STUDIO : SIZE2;
    return /* @__PURE__ */ (0, jsxs)(
      motion.View,
      {
        ...rest2,
        onPress,
        whilePress: press2,
        transition: pressMotion,
        style: ({ focused }) => [base, sizes[size], boxOf(variant, redesigned), focused && focusedBoxOf(variant, redesigned), style],
        children: [
          variant === "primary" && halo && !redesigned ? /* @__PURE__ */ (0, jsx)(FocusRing, { halo: true, radius: 6 }) : /* @__PURE__ */ (0, jsx)(FocusRing, {}),
          children,
          /* @__PURE__ */ (0, jsx)(Content, { variant, size, label, icon, iconFill })
        ]
      }
    );
  }

export { Button2 };
