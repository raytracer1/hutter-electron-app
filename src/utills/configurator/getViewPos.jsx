import * as THREE from "three";

const getViewPos = (object, camera, minDistance) => {
  const box = new THREE.Box3().setFromObject(object);
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());

  let pos = null;

  const maxSize = Math.max(size.x, size.y, size.z);
  const fov = camera.fov * (Math.PI / 180);
  const distance = maxSize / (2 * Math.tan(fov / 2));
  const centerToOrigin = center.length();

  if (centerToOrigin !== 0) {
    let ratio = distance * 1.3 / centerToOrigin;
    ratio = centerToOrigin * (1 + ratio) < minDistance ?
      (minDistance / centerToOrigin - 1) : ratio;
    pos = center.clone().multiplyScalar(1 + ratio);
  } else {
    pos = center.clone();
    pos.z = pos.z + minDistance;
  }

  return pos;
}

export default getViewPos;