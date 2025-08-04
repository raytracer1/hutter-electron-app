import * as THREE from "three";
import checkMaterialTransparentType from "./checkMaterialTransparentType";
import { MAT_MAP_TYPES } from "../../constants/constants";

const patchTextureMaps = (node, textures) => {
  const material = node?.material;
  const uniforms = material?.userData?.shader?.uniforms;
  if (!uniforms) {
    return;
  }
  let needUpdateMaterial = false;

  MAT_MAP_TYPES.forEach((mapItem) => {
    const mapType = mapItem.map_name_in_threejs;
    if (textures[mapType]) {
      if (mapType !== "aormMap") {
        if (node.material[mapType]) {
          node.material[mapType].dispose();
        }
        node.material[mapType] = textures[mapType];
        if (mapType === "normalMap" && uniforms?.useNormalAorm) {
          const newValue = textures[mapType] ? 1.0 : 0.0;
          if (uniforms.useNormalAorm.value.x !== newValue) {
            uniforms.useNormalAorm.value.x = newValue;
            material.defines.USE_MATNORMAL = newValue === 1.0 ? true : false;
            needUpdateMaterial = true;
          }
        }
      } else if (uniforms?.aormMap) {
        if (uniforms.aormMap.value) {
          uniforms.aormMap.value.dispose();
        }
        uniforms.aormMap.value = textures[mapType];
        if (uniforms?.useNormalAorm) {
          const newValue = textures[mapType] ? 1.0 : 0.0;
          if (uniforms.useNormalAorm.value.y !== newValue) {
            uniforms.useNormalAorm.value.y = newValue;
            material.defines.USE_MATAORM = newValue === 1.0 ? true : false;
            needUpdateMaterial = true;
          }
        }
      }
    }
  });

  if (needUpdateMaterial) {
    material.needsUpdate = true;
  }
}

const applyMatTextures = (
  modelUV,
  part,
  material,
) => {
  const node = part?.node;
  const textureUV = material?.textureUV;
  const isRotateUV = material?.isRotateUV;
  const textureMaps = material?.selectedTextureLoaded;

  if (node) {
    MAT_MAP_TYPES.forEach((mapItem) => {
      const mapType = mapItem.map_name_in_threejs;
      if (textureMaps[mapType]) {
        textureMaps[mapType].wrapS =
        textureMaps[mapType].wrapT =
          THREE.RepeatWrapping;
        if (mapType === "map") {
          textureMaps[mapType].colorSpace = THREE.SRGBColorSpace;
        } else {
          textureMaps[mapType].colorSpace = THREE.NoColorSpace;
        }
        let tiling = textureUV !== 0 ? modelUV / textureUV : 1;
        tiling = tiling !== 0 ? tiling : 1;

        textureMaps[mapType].repeat.set(tiling, tiling);
        textureMaps[mapType].rotation = isRotateUV ? Math.PI / 2 : 0;
      }
    })

    const transparentType = checkMaterialTransparentType(material);

    const uniforms = node?.material?.userData?.shader?.uniforms;
    if (!uniforms) {
      return;
    }

    if (transparentType === 0) {
      node.material.transmission = 0;
      node.material.alphaTest = 0.0;
    } else if (transparentType === 1) {
      node.material.transmission = 0;
      node.material.alphaTest = 0.5;
    } else {
      node.material.transmission = material?.transmission ?? 1.0;
      node.material.alphaTest = 0.0;
    }

    /* patch textures */
    patchTextureMaps(node, textureMaps);
  }
};

export default applyMatTextures;