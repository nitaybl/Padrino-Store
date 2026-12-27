// Padrino Store — shared layout tokens for the console-style interface.
// MODIFIED: the radius/gutter/top-bar tokens are live: state/ui-mode.js's redesign switches them to
// sharper geometry and wider gutters for the whole app at once (setLayout is called by Boot).
import { isRedesign } from '../state/ui-mode.js';

  var HAIRLINE = "#ffffff14";
  var HAIRLINE_FOCUS = "#ffffff29";
  var ROW_H = 72;
  var SIDEBAR_W = 88;
  var SEGMENT_H = 48;
  var GUTTER = isRedesign() ? 64 : 56;
  // The store front's own side padding (48 in the classic layout, GUTTER in the redesign); the
  // Spotlight bleeds to the edges by exactly this much.
  var PAGE_PAD = isRedesign() ? 64 : 48;
  var RADIUS_CARD = isRedesign() ? 4 : 14;
  var RADIUS_PILL = isRedesign() ? 4 : 12;
  // The redesign's top navigation bar height; classic uses no top bar (the rail has SIDEBAR_W).
  var TOPBAR_H = isRedesign() ? 92 : 72;
  function setLayout(redesign) {
    GUTTER = redesign ? 64 : 56;
    PAGE_PAD = redesign ? 64 : 48;
    RADIUS_CARD = redesign ? 4 : 14;
    RADIUS_PILL = redesign ? 4 : 12;
    TOPBAR_H = redesign ? 92 : 72;
  }

export { GUTTER, HAIRLINE, HAIRLINE_FOCUS, PAGE_PAD, RADIUS_CARD, RADIUS_PILL, ROW_H, SEGMENT_H, SIDEBAR_W, TOPBAR_H, setLayout };
