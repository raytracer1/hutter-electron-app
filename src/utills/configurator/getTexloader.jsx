import * as THREE from "three";

let texloader = null;

const getTexloader = () => {
  if (!texloader) {
    texloader = new THREE.TextureLoader();
  }
  return texloader;
}

export default getTexloader;
