import * as THREE from "three";
import {
  LOGO_MATERIAL_COLOR_SETTING,
  LOGO_MATERIAL_HEIGHT_SETTING,
  LOGO_MATERIAL_ALPHA_SETTING,
} from "../../constants/constants";

/*
  bit0: use image color;
  bit1: use material color;
  bit2: use material normal and aorm;
  bit3: use image height normal;
*/

/*
  bit0: logo alpha, 0: base material alpha; 1: upload logo alpha;
  bit1: discard or not;
*/

const checkLogoMatType = (type) => {
  const logoMat = new THREE.Vector4(0.0, 0.0, 0.0, 0.0);
  const logoMat2 = new THREE.Vector4(0.0, 0.0, 0.0, 0.0);

  if (type === "Laser_Cut") {
    logoMat2.y = 1.0;
    return {
      height: 0,
      smoothness: 0,
      logoMat: logoMat,
      logoMat2: logoMat2,
    };
  } else if (type === "Direct Print") {
    logoMat.x = 1.0;

    return {
      height: 0,
      smoothness: 0,
      logoMat: logoMat,
      logoMat2: logoMat2,
    };
  }

  const colorSetting = LOGO_MATERIAL_COLOR_SETTING.find(
    (item) => item.type === type
  );

  if (type === "Emboss" || type === "Deboss") {
    logoMat.x = 0.0;
    logoMat.y = 0.0;
  } else if (colorSetting?.multiply_base) {
    logoMat.x = 1.0;
    logoMat.y = 1.0;
  } else {
    logoMat.x = 0.0;
    logoMat.y = 1.0;
  }

  if (type !== "Emboss" && type !== "Deboss") {
    logoMat.z = 1.0;
  }

  const heightSetting = LOGO_MATERIAL_HEIGHT_SETTING.find(
    (item) => item.type === type
  );

  if (heightSetting) {
    logoMat.w = 1.0;
  }

  logoMat2.x = 1.0;
  const alphaSetting = LOGO_MATERIAL_ALPHA_SETTING.find(
    (item) => item === type
  );

  if (alphaSetting) {
    logoMat2.x = 0.0;
  }

  return {
    height: heightSetting?.height ?? 0,
    smoothness: heightSetting?.smoothness ?? 0,
    logoMat: logoMat,
    logoMat2: logoMat2,
  };
}

export default checkLogoMatType;