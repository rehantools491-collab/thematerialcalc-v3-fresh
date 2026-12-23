// Input ranges used by the Asphalt, Gravel and Dirt calculator pages and by the chatbot.
// All values are imperial (ft, in, ft², lb/ft³, ft³, yd³). Moved unchanged from the page components.

export const LENGTH_FT = { min: 0.1, max: 5000 } as const;
export const DIAMETER_FT = { min: 0.1, max: 1000 } as const;
export const AREA_FT2 = { min: 1, max: 5_000_000 } as const;

export const ASPHALT_THICKNESS_IN = { min: 0.5, max: 12 } as const;
export const ASPHALT_DENSITY_LBFT3 = { min: 90, max: 170 } as const;

export const GRAVEL_DEPTH_IN = { min: 0.5, max: 36 } as const;
export const GRAVEL_DENSITY_LBFT3 = { min: 60, max: 180 } as const;
export const GRAVEL_BAG_FT3 = { min: 0.25, max: 2 } as const;

export const DIRT_DEPTH_IN = { min: 0.5, max: 600 } as const;
export const DIRT_DEPTH_FT = { min: 0.5 / 12, max: 50 } as const;
export const DIRT_DENSITY_LBFT3 = { min: 40, max: 150 } as const;
export const DIRT_TRUCK_YD3 = { min: 1, max: 40 } as const;
