import { jsx, jsxs } from 'react/jsx-runtime';
import { useEffect, useState } from 'react';
import { FocusScope, Text, View, motion } from '@ps5-react/core';
import { useT } from '../i18n/index.js';
import { maskKey, useDebridSettings } from '../state/debrid-settings.js';
import { holdRemote, releaseRemote, useRemotePage } from '../state/phone-control.js';
import { providerInfo } from '../state/debrid.js';
import { Button2 } from './Button.jsx';
import { QrCode } from './QrCode.jsx';
import { EASE_OUT } from './ease.js';
import { playNotify } from './sounds.js';
import { colors } from './colors.js';

  var dialogEnter = { type: "tween", duration: 0.3, ease: EASE_OUT };

  // Scan the QR with a phone on the same network, paste the debrid key there, and the console
  // saves it. The server is held only while this dialog is open, unless Phone control is on.
  function PhoneKeyDialog({ onClose, role = "primary" }) {
    const t2 = useT();
    const debrid = useDebridSettings();
    const page = useRemotePage();
    const fromFallback = role === "fallback";
    const fallback = debrid.fallback || {};
    const provider = fromFallback ? fallback.provider : debrid.provider;
    const key = fromFallback ? fallback.key : debrid.key;
    const [started] = (0, useState)(() => key);
    const saved = Boolean(key) && key !== started;
    const info = provider ? providerInfo(provider) : null;

    (0, useEffect)(() => {
      holdRemote(role);
      return () => {
        releaseRemote();
      };
    }, [role]);

    (0, useEffect)(() => {
      if (saved) playNotify();
    }, [saved]);

    const close = () => {
      onClose();
      return true;
    };

    let status = t2("settings.remoteWaiting");
    if (page.error) status = t2("settings.remoteFailed");
    else if (!page.url) status = t2("settings.remoteNoAddress");
    else if (page.status === "connected") status = t2("settings.remoteConnected");
    if (saved) status = t2("settings.debridKeyPhoneSaved", { key: maskKey(key) });

    return /* @__PURE__ */ (0, jsx)(FocusScope, { trap: true, autoFocus: true, onBack: close, onAction: () => true, children: /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 50, alignItems: "center", justifyContent: "center", backgroundColor: colors.canvas + "f2" }, children: /* @__PURE__ */ (0, jsxs)(motion.View, { initial: { opacity: 0, y: 28 }, animate: { opacity: 1, y: 0 }, transition: dialogEnter, style: { width: 1280, gap: 28, borderRadius: 18, borderWidth: 1, borderColor: colors.accent + "33", backgroundColor: colors.surface, padding: 48 }, children: [
      /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 36, color: colors.fg, lineHeight: 48 }, children: t2("settings.debridKeyPhoneTitle", { provider: info ? info.name : "" }) }),
      /* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", gap: 48, alignItems: "center" }, children: [
        page.url ? /* @__PURE__ */ (0, jsx)(QrCode, { value: page.url, size: 440 }) : /* @__PURE__ */ (0, jsx)(View, { style: { width: 440, height: 440, backgroundColor: colors.canvas, borderRadius: 12 } }),
        /* @__PURE__ */ (0, jsxs)(View, { style: { flex: 1, gap: 18 }, children: [
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 24, color: colors.muted, lineHeight: 36 }, children: t2("settings.debridKeyPhoneHint") }),
          page.url ? /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 20, color: colors.accent, lineHeight: 30 }, children: page.url }) : null,
          /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "Inter-Regular", fontSize: 22, color: saved ? colors.accent : colors.fg, lineHeight: 32 }, children: status }),
          /* @__PURE__ */ (0, jsx)(Button2, { label: t2("settings.debridKeyPhoneClose"), onPress: onClose })
        ] })
      ] })
    ] }) }) });
  }

export { PhoneKeyDialog };
