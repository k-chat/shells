/**
 * Brutalist scene palette: raw concrete, graphite, chalk and carbon.
 *
 * Single source of truth for the WebGL side so the specimens, the morphospace
 * cube and the lighting stay in the same monochrome register as the page chrome.
 */
export const PALETTE = Object.freeze({
  void: "#101010",       // scene background and fog
  carbon: "#1b1b19",     // deepest recesses, aperture mouth
  graphite: "#5c5b57",   // shadow bands, grid lines
  concrete: "#a8a6a0",   // primary material, mid-grey body
  steel: "#c9c7c0",      // secondary surfaces, morphospace points
  chalk: "#ebe9e2",      // highlights, wireframes, type in 3d
});

export default PALETTE;
