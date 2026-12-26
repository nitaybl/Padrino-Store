// reconstructed from the esbuild bundle in eboot.bin
// MODIFIED: Padrino Store palette — warm black canvas, single gold accent (#e09f3e),
  // no stray brand blue. accentFg is the ink that sits ON gold.
  // MODIFIED: the fields are rewritten in place by ui/themes.js when the player picks another
  // theme in Settings; `rail` is the sidebar's own darker tone.

  var colors = {
    canvas: "#121110",
    rail: "#0f0e0c",
    surface: "#1c1a17",
    surface2: "#26231f",
    surface3: "#302c27",
    fg: "#f5f1ea",
    muted: "#a39c92",
    subtle: "#6e675e",
    accent: "#e09f3e",
    accentBright: "#f2b655",
    accentInk: "#1a1408",
    // Ink for text and glyphs drawn on top of the gold accent.
    accentFg: "#1a1408",
    // Soft status tones beside the CDN pastels: a source that suits the console, or one to look at first.
    ok: "#a7f3d0",
    warn: "#fde68a",
    info: "#a5f3fc"
  };

export { colors };
