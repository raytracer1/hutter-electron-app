export const LOGO_TYPES = 2; // 0 - images; 1 - texts
export const MAX_LOGO_ALTAS_SINGLE_RESOLUTION = 1024
export const MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION = 1024;
export const MAX_LOGO_ALTAS_DIVIDE = 4;
export const MAX_LOGO_ALTAS_COUNT = (MAX_LOGO_ALTAS_DIVIDE * MAX_LOGO_ALTAS_DIVIDE);
export const MAX_LOGO_ALTAS_RESOLUTION = (MAX_LOGO_ALTAS_DIVIDE * MAX_LOGO_ALTAS_SINGLE_RESOLUTION);
export const MAX_LOGO_ALTAS_MAT_RESOLUTION = (MAX_LOGO_ALTAS_DIVIDE * MAX_LOGO_ALTAS_SINGLE_RESOLUTION);
export const DEFAULT_LOGO_SCALE = 7;
export const DEFAULT_LOGO_TILING = 5;
export const MAX_LOGO_TEXT_LENGTH = 15;
export const CAMERA_FOV = 30;
export const MAX_CAPTURE_ANGLE = 6;
export const CAPTURE_RES = 1024;
export const MAX_PRINTS_COUNT = 16;
export const MAX_FULL_PRINT_SINGLE_RESOLUTION = 4096;
export const MAX_FULL_PRINT_ALTAS_RESOLUTION = 8192;

export const MODEL_MAP_TYPES = [
  "diffuse",
  "normal",
  "ao",
  "diffuse2",
  "normal2",
  "ao2",
];

export const MAT_MAP_TYPES = [
  { origin: "basecolor", map_name_in_threejs: "map" },
  { origin: "normal", map_name_in_threejs: "normalMap" },
  { origin: "aorm", map_name_in_threejs: "aormMap" },
];

export const CAPTURE_ANGLE = [
  "front",
  "top",
  "right",
  "left"
];

export const LOGO_MATERIAL_COLOR_SETTING = [
  { type: "Reflective_Print", multiply_base: true, warning: false },
  { type: "High_Gloss_Print", multiply_base: true, warning: false },

  { type: "Heat_Transfer_Matte", multiply_base: true, warning: true },
  { type: "Heat_Transfer_Shiny", multiply_base: true, warning: true },
  { type: "Heat_Transfer_Reflective", multiply_base: true, warning: true },
  { type: "Heat_Transfer_Metallic", multiply_base: true, warning: true },
  { type: "Thermochromic", multiply_base: false, warning: false },

  { type: "Silicon_Matte", multiply_base: true, warning: true },
  { type: "Silicon_Shiny", multiply_base: true, warning: true },
  { type: "Silicon_Glitter_Injection_Dense", multiply_base: true, warning: true },
  { type: "Silicon_Glitter_Injection_Low", multiply_base: true, warning: true },
  { type: "Silicon_Transparent", multiply_base: true, warning: true },
  { type: "Silicon_Recycled_Grind_Dense", multiply_base: true, warning: true },
  { type: "Silicon_Recycled_Grind_Low", multiply_base: true, warning: true },

  { type: "TPU_Matte", multiply_base: true, warning: true },
  { type: "TPU_Shiny", multiply_base: true, warning: true },
  { type: "TPU_Grind_Flake", multiply_base: true, warning: true },
  { type: "TPU_Transparent_Grind", multiply_base: true, warning: true },
  { type: "TPU_Glitter_Low", multiply_base: true, warning: true },
  { type: "TPU_Glitter_Dense", multiply_base: true, warning: true },
  { type: "TPU_Metallic", multiply_base: true, warning: true },

  { type: "Embroidery_Satin", multiply_base: true, warning: true },
  { type: "Embroidery_Twill", multiply_base: true, warning: true },
  { type: "Embroidery_Cross_Stitch", multiply_base: true, warning: true },
  { type: "Fleece", multiply_base: true, warning: true },

  { type: "Leather_Surface", multiply_base: true, warning: true },
  { type: "Suede", multiply_base: true, warning: true },
  { type: "Paper_Yarn", multiply_base: true, warning: true },
  { type: "Recycled_Fabric", multiply_base: true, warning: true },
  { type: "Recycled_Fiber", multiply_base: true, warning: true },
  { type: "Felt", multiply_base: true, warning: true },
  { type: "Printed_Label_Fabric", multiply_base: true, warning: true },
  { type: "Tyvek", multiply_base: true, warning: true },
  { type: "Cork", multiply_base: false, warning: true },
  { type: "Fiber_Plant_Fabric", multiply_base: true, warning: true },
  { type: "Metal", multiply_base: true, warning: true },
 
  { type: "Gold_Foil_Print_Finishing", multiply_base: false, warning: false },
  { type: "Silver_Foil_Print_Finishing", multiply_base: true, warning: true },
];

export const LOGO_MATERIAL_HEIGHT_SETTING = [
  { type: "Silicon_Matte", height: 3, smoothness: 2 },
  { type: "Silicon_Shiny", height: 3, smoothness: 2 },
  { type: "Silicon_Glitter_Injection_Low", height: 3, smoothness: 3 },
  { type: "Silicon_Glitter_Injection_Dense", height: 3, smoothness: 2 },
  { type: "Silicon_Transparent", height: 3, smoothness: 2 },
  { type: "Silicon_Recycled_Grind_Dense", height: 5, smoothness: 2 },
  { type: "Silicon_Recycled_Grind_Low", height: 5, smoothness: 2 },

  { type: "TPU_Matte", height: 1, smoothness: 1 },
  { type: "TPU_Shiny", height: 1, smoothness: 1 },
  { type: "TPU_Grind_Flake", height: 1, smoothness: 2 },
  { type: "TPU_Transparent_Grind", height: 1, smoothness: 2 },
  { type: "TPU_Glitter_Low", height: 1, smoothness: 1 },
  { type: "TPU_Glitter_Dense", height: 1, smoothness: 1 },
  { type: "TPU_Metallic", height: 1, smoothness: 1 },

  { type: "Emboss", height: 6, smoothness: 3 },
  { type: "Deboss", height: 6, smoothness: 3 },

  { type: "Embroidery_Satin", height: 1, smoothness: 4 },
  { type: "Embroidery_Twill", height: 1, smoothness: 4 },
  { type: "Embroidery_Cross_Stitch", height: 1, smoothness: 4 },
  { type: "Fleece", height: 3, smoothness: 2 },

  { type: "Leather_Surface", height: 1, smoothness: 1 },
  { type: "Suede", height: 2, smoothness: 2 },
  { type: "Paper_Yarn", height: 0.5, smoothness: 1 },
  { type: "Recycled_Fabric", height: 3, smoothness: 1 },
  { type: "Recycled_Fiber", height: 3, smoothness: 1 },
  { type: "Felt", height: 2, smoothness: 2 },
  { type: "Printed_Label_Fabric", height: 0.5, smoothness: 1 },
  { type: "Tyvek", height: 0.5, smoothness: 1 },
  { type: "Cork", height: 4, smoothness: 1 },
  { type: "Fiber_Plant_Fabric", height: 0.5, smoothness: 1 },
  { type: "Metal", height: 3, smoothness: 1 },
]

export const LOGO_MATERIAL_ALPHA_SETTING = [
  "Reflective_Print",
  "High_Gloss_Print",
]

export const SERVER_URL = process.env.REACT_APP_SERVER_URL;

export  const ENV_PARA = [
  { str: "exposure",     value: "exposure",   default: 1.1,  min: 0.0,  max: 10     },
];

export const HDR_PARA = [
  { str: "intensity",    value: "envMap", value1: "intensity",               default: 1.0,  min: 0.0,  max: 10     },
  { str: "rough",        value: "envMap", value1: "roughness",               default: 0.0,  min: 0.0,  max: 10     },
  { str: "saturation",   value: "envMap", value1: "saturation",              default: 1.0,  min: 0.0,  max: 10      },
  { str: "rotation.x",   value: "envMap", value1: "rotation",   value2: "y", default: 0,    min: 0.0,  max: 360    },
  { str: "rotation.y",   value: "envMap", value1: "rotation",   value2: "x", default: 0,    min: 0.0,  max: 360    },
]

export const KEY_PARA = [
  { str: "intensity",    value: "keyLight",   value1: "intensity",      default: 0.0,  min: 0.0,  max: 100    },
  { str: "kelvin",       value: "keyLight",   value1: "kelvin",         default: 3500, min: 2700, max: 6500   },
]

export const FILL_PARA = [
  { str: "intensity",    value: "fillLight",  value1: "intensity",       default: 0.0,  min: 0.0,  max: 100    },
];

export const ENV_DEFAULT = {
  exposure: 1.1,
  envMap: {
    url: null,
    roughness: 0.0,
    intensity: 1.0,
    saturation: 1.0,
    rotation: {
      x: 0.0,
      y: 0.0,
    },
  },
  keyLight: {
    intensity: 0.0,
    kelvin: 3500,
  },
  fillLight: {
    intensity: 0.0,
  }
};

export const SPOTLIGHT_X_ROT = 0.5;
export const SPOTLIGHT_Y_ROT = -0.3;

export const MAX_GRADIENT = 6;

export const TEXT_FONT = "360px Arial Black";
export const TEXT_PADDING = 40;

export const ICON_SIZE = 46;
export const COLOR_BALL_SIZE = 48;
export const MAX_ICON_ONE_LINE_MOBILE = 5;
export const MAX_ICON_ONE_LINE_DESKTOP = 8;

export const MAX_LOGO_SCALE = 80;
export const MAX_PATTERN_SCALE = 10;
