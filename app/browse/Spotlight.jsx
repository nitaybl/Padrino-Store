// reconstructed from the esbuild bundle in eboot.bin
// MODIFIED: the redesign gives the hero a sharper, full-bleed stage with an editorial blurb (index
// number, logo, summary) and moves the slide list under it as a numbered index strip.

import '../assets/Inter-Regular.ttf';
import '../assets/JetBrainsMono-Regular.ttf';
import { jsx, jsxs } from 'react/jsx-runtime';
import { memo, useEffect, useRef, useState } from 'react';
import { FIRST_POPULAR } from './PopularRail.jsx';
import { FAMOUS, picked, shuffle } from './picks.js';
import { SpotlightList } from './SpotlightList.jsx';
import { useSlides } from './useSlides.js';
import { games } from '../data/catalog.js';
import { HERO } from '../data/curate.js';
import { LATIN_IN_RTL, focusEnd, useLocale, useT } from '../i18n/index.js';
import { genreLabel, getGame, isHidden, summaryOf } from '../state/catalog.js';
import { useNavActions, useNavState } from '../state/nav.jsx';
import { useStoreActions, useWishlist } from '../state/store.jsx';
import { useRedesign } from '../state/ui-mode.js';
import { Button2 } from '../ui/Button.jsx';
import { GameLogo, logoStyle } from '../ui/GameLogo.jsx';
import { WishHeart } from '../ui/WishHeart.jsx';
import { EASE_OUT } from '../ui/ease.js';
import { PAGE_PAD, RADIUS_CARD } from '../ui/tokens.js';
import { AnimatePresence, Image, Text, View, motion } from '@ps5-react/core';
import { colors } from '../ui/colors.js';

  // Five slides, new on every launch: four of the hand-picked famous games (picks.js), and one
  // surprise from the rest of the catalog's well-dressed games. A slide needs only its hero art: a
  // game with no logo shows its title in its place (GameLogo).
  function selectFeatured() {
    const curated = HERO.map((id) => getGame(id)).filter((game) => game && game.art.logo && !isHidden(game));
    if (curated.length >= 3) return curated;
    const famous = picked(games, FAMOUS).filter((game) => game.art.hero && !isHidden(game));
    const chosen = new Set(famous);
    const surprise = shuffle(games.filter((game) => game.art.hero && game.genres.length && !chosen.has(game) && !isHidden(game) && (game.art.logo || game.recommendations > 0 || game.metacritic)));
    const slides = [...famous.slice(0, 4), ...surprise.slice(0, 5 - Math.min(4, famous.length))];
    return shuffle(slides.length ? slides : games.filter((game) => game.art.hero && !isHidden(game)).slice(0, 5));
  }
  var featured = selectFeatured();
  var ART = { width: 1616, height: 660 };
  var LOGO2 = [320, 112, 48 * 256];
  function prefetchSlides() {
    for (const game of featured) {
      if (game.art.hero) Image.prefetch(game.art.hero, ART).catch(() => {
      });
      if (game.art.logo) Image.prefetch(game.art.logo, { ...logoStyle(game, ...LOGO2), resizeMode: "contain" }).catch(() => {
      });
    }
  }
  function Art({ game, redesigned }) {
    const [shown, setShown] = (0, useState)(game);
    (0, useEffect)(() => {
      if (shown === game) return void 0;
      const id = setTimeout(() => setShown(game), 20);
      return () => clearTimeout(id);
    }, [game, shown]);
    if (!shown.art.hero) return null;
    return /* @__PURE__ */ (0, jsx)(
      Image,
      {
        source: { uri: shown.art.hero },
        resizeMode: "cover",
        style: [{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, borderRadius: redesigned ? RADIUS_CARD : 18 }, shown.art.tint ? { backgroundColor: shown.art.tint } : null]
      }
    );
  }
  function Blurb({ game, active: activeSlide, total }) {
    useT();
    const { rtl } = useLocale();
    const redesigned = useRedesign();
    const [ready, setReady] = (0, useState)(null);
    const current = (0, useRef)(game.id);
    current.current = game.id;
    (0, useEffect)(() => {
      const id2 = setTimeout(() => setReady(game.id), 800);
      return () => clearTimeout(id2);
    }, [game.id]);
    const id = game.id;
    const index = `${String(activeSlide + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    const logo = /* @__PURE__ */ (0, jsx)(
      GameLogo,
      {
        game,
        width: redesigned ? 352 : LOGO2[0],
        height: redesigned ? 123 : LOGO2[1],
        area: LOGO2[2],
        onReady: () => current.current === id && setReady(id)
      },
      "logo"
    );
    const genreStyle = redesigned
      ? { marginBottom: -8, fontFamily: "Inter-Regular", fontSize: 18, fontWeight: 600, letterSpacing: 1.6, color: colors.accent, lineHeight: 30 }
      : { marginBottom: -12, fontFamily: "Inter-Regular", fontSize: 21, color: colors.muted, lineHeight: 30 };
    const summaryStyle = { width: redesigned ? 640 : 552, fontFamily: "Inter-Regular", fontSize: 23, color: colors.fg + "d9", numberOfLines: 3, ellipsizeMode: "tail", lineHeight: redesigned ? 35 : 37 };
    const genres = /* @__PURE__ */ (0, jsx)(Text, { style: genreStyle, children: game.genres.map(genreLabel).join(" \xB7 ") }, "genres");
    const summary = /* @__PURE__ */ (0, jsx)(Text, { style: [summaryStyle, rtl ? LATIN_IN_RTL : void 0], children: summaryOf(game) }, "summary");
    return /* @__PURE__ */ (0, jsx)(AnimatePresence, { mode: "wait", initial: false, children: /* @__PURE__ */ (0, jsxs)(
      motion.View,
      {
        style: { gap: redesigned ? 20 : 30 },
        initial: { opacity: 0, y: 12 },
        animate: ready === game.id ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 },
        exit: { opacity: 0, y: -6, transition: { type: "tween", duration: 0.15, ease: "easeIn" } },
        transition: { type: "tween", duration: 0.45, ease: EASE_OUT },
        children: redesigned
          ? [/* @__PURE__ */ (0, jsxs)(View, { style: { flexDirection: "row", alignItems: "center", gap: 14 }, children: [
              /* @__PURE__ */ (0, jsx)(View, { style: { width: 34, height: 3, backgroundColor: colors.accent } }),
              /* @__PURE__ */ (0, jsx)(Text, { style: { fontFamily: "JetBrainsMono-Regular", fontSize: 17, fontWeight: 700, color: colors.fg, letterSpacing: 1.2 }, children: index })
            ] }, "index"), logo, genres, summary]
          : [logo, genres, summary]
      },
      game.id
    ) });
  }
  function WishButton({ id, toList, nextDown = FIRST_POPULAR }) {
    const t2 = useT();
    const { rtl } = useLocale();
    const wishlist = useWishlist();
    const { toggleWish } = useStoreActions();
    const wished = wishlist.includes(id);
    return /* @__PURE__ */ (0, jsx)(
      Button2,
      {
        variant: "outline",
        size: "lg",
        label: wished ? t2("browse.favorited") : t2("browse.addToFavorites"),
        focusKey: "spotlight:wish",
        nextFocusUp: "nav:current",
        nextFocusDown: nextDown,
        ...focusEnd(rtl, toList),
        onPress: () => toggleWish(id),
        children: /* @__PURE__ */ (0, jsx)(WishHeart, { active: wished })
      }
    );
  }
  function Spotlight() {
    return /* @__PURE__ */ (0, jsx)(Carousel, { shown: useNavState().top.name === "browse" });
  }
  var Carousel = (0, memo)(function Carousel2({ shown }) {
    const t2 = useT();
    const { rtl } = useLocale();
    const redesigned = useRedesign();
    const slides = useSlides(featured.length, shown);
    const { openGame } = useNavActions();
    const game = featured[slides.active];
    (0, useEffect)(() => {
      const id = setTimeout(prefetchSlides, 1500);
      return () => clearTimeout(id);
    }, []);
    if (redesigned) {
      return /* @__PURE__ */ (0, jsxs)(View, { style: { gap: 14 }, children: [
        /* @__PURE__ */ (0, jsxs)(View, { style: [{ position: "relative", height: 620, overflow: "hidden", borderRadius: RADIUS_CARD, backgroundColor: colors.surface2 }, rtl ? { marginRight: -PAGE_PAD } : { marginLeft: -PAGE_PAD }], children: [
          /* @__PURE__ */ (0, jsx)(Art, { game, redesigned: true }),
          /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundGradient: { type: "linear", to: rtl ? "left" : "right", stops: [{ color: "#000000", offset: 0 }, { color: "#000000e6", offset: 0.28 }, { color: "#00000073", offset: 0.55 }, { color: "transparent", offset: 0.82 }] } } }),
          /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundGradient: { type: "linear", to: "top", stops: [{ color: "transparent", offset: 0.35 }, { color: "#000000e0", offset: 1 }] } } }),
          /* @__PURE__ */ (0, jsxs)(View, { style: rtl ? { position: "absolute", top: 0, bottom: 0, right: 0, width: 820, justifyContent: "flex-end", padding: 56 } : { position: "absolute", top: 0, bottom: 0, left: 0, width: 820, justifyContent: "flex-end", padding: 56 }, children: [
            /* @__PURE__ */ (0, jsx)(Blurb, { game, active: slides.active, total: featured.length }),
            /* @__PURE__ */ (0, jsxs)(View, { style: { marginTop: 28, flexDirection: "row", gap: 12 }, children: [
              /* @__PURE__ */ (0, jsx)(
                Button2,
                {
                  variant: "primary",
                  size: "lg",
                  label: t2("browse.viewGame"),
                  halo: false,
                  focusKey: "spotlight:cta",
                  nextFocusUp: "nav:current",
                  nextFocusDown: "spotlight:0",
                  onPress: () => openGame(game.id, "spotlight:cta")
                }
              ),
              /* @__PURE__ */ (0, jsx)(WishButton, { id: game.id, toList: `spotlight:${slides.active}`, nextDown: "spotlight:0" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ (0, jsx)(SpotlightList, { games: featured, slides })
      ] });
    }
    return /* @__PURE__ */ (0, jsxs)(View, { style: [{ position: "relative", height: 660 }, rtl ? { marginRight: -PAGE_PAD } : { marginLeft: -PAGE_PAD }], children: [
      /* @__PURE__ */ (0, jsxs)(View, { style: { position: "relative", flex: 1, height: 660, overflow: "hidden", borderRadius: 18, backgroundColor: colors.surface2 }, children: [
        /* @__PURE__ */ (0, jsx)(Art, { game }),
        /* @__PURE__ */ (0, jsx)(View, { style: rtl ? { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundGradient: { type: "linear", to: "left", stops: [{ color: "#000000", offset: 0 }, { color: "#ffffffbf", offset: 0.35 }, { color: "transparent", offset: 0.75 }] } } : { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundGradient: { type: "linear", to: "right", stops: [{ color: "#000000", offset: 0 }, { color: "#ffffffbf", offset: 0.35 }, { color: "transparent", offset: 0.75 }] } } }),
        /* @__PURE__ */ (0, jsx)(View, { style: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundGradient: { type: "linear", to: "top", stops: [{ color: "#000000b3", offset: 0 }, { color: "transparent", offset: 0.5 }] } } }),
        /* @__PURE__ */ (0, jsx)(View, { style: rtl
          ? { position: "absolute", top: 0, bottom: 0, left: 0, width: 560, backgroundGradient: { type: "linear", to: "right", stops: [{ color: "#000000e6", offset: 0 }, { color: "transparent", offset: 0.9 }] } }
          : { position: "absolute", top: 0, bottom: 0, right: 0, width: 560, backgroundGradient: { type: "linear", to: "left", stops: [{ color: "#000000e6", offset: 0 }, { color: "transparent", offset: 0.9 }] } } }),
        /* @__PURE__ */ (0, jsxs)(View, { style: rtl ? { position: "absolute", top: 0, bottom: 0, right: 0, width: 672, justifyContent: "flex-end", padding: 60 } : { position: "absolute", top: 0, bottom: 0, left: 0, width: 672, justifyContent: "flex-end", padding: 60 }, children: [
          /* @__PURE__ */ (0, jsx)(Blurb, { game, active: slides.active, total: featured.length }),
          /* @__PURE__ */ (0, jsxs)(View, { style: { marginTop: 30, flexDirection: "row", gap: 12 }, children: [
            /* @__PURE__ */ (0, jsx)(
              Button2,
              {
                variant: "primary",
                size: "lg",
                label: t2("browse.viewGame"),
                // The plain ring of the page's other buttons, not the primary button's halo.
                halo: false,
                focusKey: "spotlight:cta",
                nextFocusUp: "nav:current",
                nextFocusDown: FIRST_POPULAR,
                onPress: () => openGame(game.id, "spotlight:cta")
              }
            ),
            /* @__PURE__ */ (0, jsx)(WishButton, { id: game.id, toList: `spotlight:${slides.active}` })
          ] })
        ] }),
        /* @__PURE__ */ (0, jsx)(View, { style: [{ position: "absolute", top: 24, bottom: 24, width: 390, borderRadius: 18, backgroundColor: colors.canvas + "cc" }, rtl ? { left: 24 } : { right: 24 }], children: /* @__PURE__ */ (0, jsx)(SpotlightList, { games: featured, slides }) })
      ] })
    ] });
  });

export { Spotlight };
