import * as THREE from "three";
import caculateRot from "./caculateRot";
import caculateOffset from "./caculateOffset";
import {
  generateLogoAltas
} from "./generateLogoAltas";
import {
  generateLogoMatAltas,
  generateLogoMatAltasWithData
} from "./generateLogoMatAltas";
import checkLogoMatType from "./checkLogoMatType";
import {
  MAX_LOGO_ALTAS_COUNT,
  DEFAULT_LOGO_SCALE
} from "../../constants/constants";

const constructLogosInfo = (logoImages, logoDesigns) => {
  const logoInfo = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, DEFAULT_LOGO_SCALE, 0.0));
  const logoOffset = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, 0.0, 0.0));
  const logoPosRot = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.5, 0.5, 1.0, 0.0));  
  const logoSetColor = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, 0.0, 0.0));
  const logoMat = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, 0.0, 0.0));
  const logoMat2 = new Array(MAX_LOGO_ALTAS_COUNT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, 0.0, 0.0));

  let logoMap = null;
  let logoBasecolorMap = null;
  let logoNormalMap = null;
  let logoAormMap = null;
  let logoHeightMap = null;
  let logoHeightNormalMap = null;

  const logoCount = logoDesigns?.length;
  const imageLength = logoImages?.length;

  for (let index = 0; index < logoCount; index++) {
    const logo = logoDesigns?.[index];
    const image = logoImages?.[logo.imageIndex];

    /* generate logo image textures */
    logoMap = generateLogoAltas("color", logo.textureIndex, image?.image);
  
    if (logo.type === 0 && imageLength > 0 && image?.image) {
      const logoMatInfo = checkLogoMatType(logo?.options?.material?.type);

      logoMat[index].copy(logoMatInfo.logoMat);
      logoMat2[index].copy(logoMatInfo.logoMat2);

      if (logoMat[index].z === 1.0) {
        /* generate logo material textures */
        if (logo?.options?.material?.basecolor) {
          logoBasecolorMap = generateLogoMatAltas("basecolor", logo.textureIndex,
            logo?.options?.material?.basecolor);
        }

        if (logo?.options?.material?.normal) {
          logoNormalMap = generateLogoMatAltas("normal", logo.textureIndex,
            logo?.options?.material?.normal);
        }

        if (logo?.options?.material?.aorm) {
          logoAormMap = generateLogoMatAltas("aorm", logo.textureIndex,
            logo?.options?.material?.aorm);
        }
      }

      if (logoMat[index].w === 1.0) {
        if (logo?.options?.material?.height) {
          logoHeightMap = generateLogoMatAltasWithData("height", logo.textureIndex,
            logo?.options?.material?.height);
        }

        if (logo?.options?.material?.heightNormal) {
          logoHeightNormalMap = generateLogoMatAltasWithData("heightNormal", logo.textureIndex,
            logo?.options?.material?.heightNormal);
        }
      }
    }

    logoInfo[index].x = (logo.inside ?? false) ? 1 : 0;
    logoInfo[index].y = logo.textureIndex;
    logoInfo[index].z = logo.options.scale;

    logoOffset[index] = caculateOffset(logo.options.rotate, logo.width, logo.height);

    logoPosRot[index].x = logo.options.pos.x;
    logoPosRot[index].y = logo.options.pos.y;
    const rotValue = caculateRot(logo.options.rotate);
    logoPosRot[index].z = rotValue.x;
    logoPosRot[index].w = rotValue.y;

    if (logo.options?.color) {
      const tempColor = new THREE.Color(0xffffff);
      tempColor.set(logo.options?.color);
      logoSetColor[index].set(tempColor.r, tempColor.g, tempColor.b, 1.0);
    }
  }

  return {
    logoCount,
    logoInfo,
    logoOffset,
    logoPosRot,
    logoSetColor,
    logoMat,
    logoMat2,
    logoMap,
    logoBasecolorMap,
    logoNormalMap,
    logoAormMap,
    logoHeightMap,
    logoHeightNormalMap,
  }
};

export default constructLogosInfo;