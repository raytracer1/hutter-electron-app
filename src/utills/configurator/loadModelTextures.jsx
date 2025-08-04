import * as THREE from "three";
import loadKTX2Textures from "./loadKTX2Textures";
import { MODEL_MAP_TYPES } from "../../constants/constants";

const loadModelTextures = async (modelTexturesUrls) => {
  let modelTextures = {};

  for (let mapItem of MODEL_MAP_TYPES) {
    if (modelTexturesUrls?.[mapItem]) {
      const texture = await loadKTX2Textures(modelTexturesUrls?.[mapItem]);
      if (texture) {
        if (mapItem === "diffuse" || mapItem === "diffuse2") {
          texture.colorSpace = THREE.SRGBColorSpace;
        } else {
          texture.colorSpace = THREE.NoColorSpace;
        }
        texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
        modelTextures = { ...modelTextures, [mapItem]: texture };
      }
    }
  }

  return modelTextures;
}

export default loadModelTextures;