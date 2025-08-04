import * as THREE from "three";
import parseGradientColor from "./parseGradientColor";
import { MAX_GRADIENT } from "../../constants/constants";

const applyColor = (
  curPart,
  colorDesign,
) => {
  const node = curPart?.node;
  if (!node) {
    return;
  }

  const uniforms = node?.material?.userData?.shader?.uniforms;
  if (!uniforms) {
    return;
  }

  if (!uniforms.colorInfo) {
    return;
  }

  const result = parseGradientColor(colorDesign);
  uniforms.colorInfo.value.x = result.type;

  if (result.type === 0) {
    const color = node.material.color;
    color.set(result.color);
  } else {
    const length = result.colors.length > MAX_GRADIENT ?
      MAX_GRADIENT : result.colors.length;

    uniforms.colorInfo.value.y = length;
    uniforms.colorInfo.value.z = result.deg.x;
    uniforms.colorInfo.value.w = result.deg.y;    

    if (uniforms.gradients) {
      for (let i = 0; i < length; i++) {
        const tempColor = new THREE.Color(0xffffff);
        tempColor.set(result.colors[i]);
        uniforms.gradients.value[i].set(
          tempColor.r,
          tempColor.g,
          tempColor.b,
          result.percents[i]
        );
      }

      uniforms.gradients.needsUpdate = true;
    }
  }
};

export default applyColor;