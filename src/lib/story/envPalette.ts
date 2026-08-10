/**
 * Environment / 3D world palette — separate from UI brand tokens in globals.css.
 * Use for land, construction, and interior materials so UI chrome can be refined independently.
 */
export const envPalette = {
  land: {
    soilDark: "#5a4a38",
    soilMid: "#6e5a42",
    soilLight: "#8a7355",
    grassDeep: "#4a5c3a",
    grassMid: "#5f7148",
    grassSun: "#7a8a58",
    dryGrass: "#8a7f55",
    road: "#5a5650",
    roadEdge: "#6e6860",
    path: "#7a6e5c",
    boundary: "#d9d0c0",
    boundaryPost: "#8a8378",
    marker: "#9a7b4f",
    markerStem: "#5c5348",
    skyZenith: "#b8c4c8",
    skyHorizon: "#d4cbc0",
    sun: "#fff1d6",
    fill: "#c5d0d4",
    ambient: "#ebe4d8",
    hemiSky: "#c5d2d6",
    hemiGround: "#6a5e4c",
    fogNear: "#cfc6b6",
    fogFar: "#b8b0a4",
  },
} as const;
