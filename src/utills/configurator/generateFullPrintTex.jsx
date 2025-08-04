import * as THREE from "three";
import generateFullPrintAltas from "./generateFullPrintAltas";

const generateFullPrintTex = (ktx2Textures) => {
  if (!ktx2Textures) {
    return null;
  }

  if (!Array.isArray(ktx2Textures)) {
    return null;
  }

  const ktx2Count = ktx2Textures?.length;
  if (ktx2Count <= 0) {
    return null;
  }

  if (ktx2Count > 1) {
    return generateFullPrintAltas(ktx2Textures);
  } else if (ktx2Count === 1) {
    ktx2Textures[0].colorSpace = THREE.SRGBColorSpace;
    ktx2Textures[0].wrapS = ktx2Textures[0].wrapT = THREE.RepeatWrapping;
    ktx2Textures[0].repeat.set(1, 1);
    return {
      divide: 1,
      texture: ktx2Textures[0],
      altasCount: 1,
    };
  } else {
    return null;
  }
}

export default generateFullPrintTex;