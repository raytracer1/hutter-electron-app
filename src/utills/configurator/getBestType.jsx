import * as THREE from "three";
import getHelperRender from "./getHelperRender";

const getBestType = () => {
  let renderer = getHelperRender();

  const isWebGL2 = renderer.capabilities.isWebGL2;
  const hasHalfFloat = renderer.extensions.get('EXT_color_buffer_half_float');
  const hasFloat = renderer.extensions.get('EXT_color_buffer_float');

  let bestType = THREE.UnsignedByteType;

  if (isWebGL2 && hasHalfFloat) {
    bestType = THREE.HalfFloatType;
  } else if (isWebGL2 && hasFloat) {
    bestType = THREE.FloatType;
  }

  return bestType;
};

export default getBestType;