import * as THREE from "three";

const caculateOuterOffset = (rotate, width, height) => {
  let ratioX = 1.0;
  let ratioY = 1.0;
  const ratioOffset = new THREE.Vector4(0.0, 0.0, 0.0, 0.0);
  const angleRad = rotate * (Math.PI / 180.0);
  const cos = Math.abs(Math.cos(angleRad));
  const sin = Math.abs(Math.sin(angleRad));

  if (width < height) {
    ratioX = width / height;
  } else {
    ratioY = height / width;
  }

  ratioOffset.x = (1.0 - ratioX) / 2.0;
  ratioOffset.y = (1.0 - ratioY) / 2.0;
  ratioOffset.z = ratioX * cos + ratioY * sin;
  ratioOffset.w = ratioX * sin + ratioY * cos;

  ratioOffset.z = (1.0 - ratioOffset.z) / 2.0;
  ratioOffset.w = (1.0 - ratioOffset.w) / 2.0;

  return ratioOffset;
}

export default caculateOuterOffset;