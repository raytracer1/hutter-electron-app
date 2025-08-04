import * as THREE from "three";
import getHelperRender from "./getHelperRender";

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const ktx2Image = (ktx2Texture, imageData) => {
  const renderer = getHelperRender();
  const gl = renderer.getContext();

  const width = imageData.width;
  const height = imageData.height;
  ktx2Texture.colorSpace = THREE.SRGBColorSpace;

  let scene = new THREE.Scene();
  let material = new THREE.MeshBasicMaterial(
    { map: ktx2Texture }
  );
  let quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    material
  );
  scene.add(quad);

  renderer.setSize(width, height);
  renderer.render(scene, camera);

  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, imageData.data);

  scene.remove(quad);
  material.dispose();
  material = null;
  quad.geometry.dispose();
  quad.geometry = null;
  quad = null;
  scene.clear();
  scene = null;

  renderer.setSize(1, 1);
}

export default ktx2Image;