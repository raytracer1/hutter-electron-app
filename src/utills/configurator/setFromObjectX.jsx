import * as THREE from "three";

const setFromObjectX = (object) => {
  const box = new THREE.Box3();
  let posMin = new THREE.Vector3(Infinity, Infinity, Infinity);
  let posMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);
  let negMin = new THREE.Vector3(Infinity, Infinity, Infinity);
  let negMax = new THREE.Vector3(-Infinity, -Infinity, -Infinity);

  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const position = child.geometry.attributes.position.array;
      const matrixWorld = child.matrixWorld;

      for (let i = 0; i < position.length; i += 3) {
        let vertex = new THREE.Vector3(position[i], position[i + 1], position[i + 2]);
        vertex.applyMatrix4(matrixWorld);

        if (vertex.x > 0) {
          posMin.min(vertex);
          posMax.max(vertex);
        } else {
          negMin.min(vertex);
          negMax.max(vertex);
        }
      }
    }
  });

  if (posMin.x !== Infinity) {
    box.set(posMin, posMax);
  } else {
    box.set(negMin, negMax)
  }

  return box;
}

export default setFromObjectX;