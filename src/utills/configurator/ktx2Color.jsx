import * as THREE from "three";
import getHelperRender from "./getHelperRender";

const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

const ktx2Color = (ktx2Texture, uv) => {
  const renderer = getHelperRender();
  const gl = renderer.getContext();
  const texture = ktx2Texture.clone();

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.repeat.set(1, 1);

  let scene = new THREE.Scene();
  let material = new THREE.MeshBasicMaterial(
    { map: texture }
  );
  let quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    material
  );
  const offsetX = uv.x - 0.5;
  const offsetY = uv.y - 0.5;
  quad.material.map.offset.set(offsetX, offsetY);
  quad.material.map.needsUpdate = true;
  scene.add(quad);

  renderer.setSize(1, 1);
  renderer.render(scene, camera);

  const pixelBuffer = new Uint8Array(4);
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixelBuffer);

  texture.dispose();

  scene.remove(quad);
  material.dispose();
  material = null;
  quad.geometry.dispose();
  quad.geometry = null;
  quad = null;
  scene.clear();
  scene = null;

  renderer.setSize(1, 1);
  return pixelBuffer;
}

export default ktx2Color;