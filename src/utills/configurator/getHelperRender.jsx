import * as THREE from "three";

let renderer = null;

const getHelperRender = () => {
  if (renderer === null) {
    renderer = new THREE.WebGLRenderer();
  }
  return renderer;
};

export default getHelperRender;