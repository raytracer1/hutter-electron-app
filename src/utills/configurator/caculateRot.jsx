import * as THREE from "three";

const caculateRot = (rotate) => {
  let cosAndSin = new THREE.Vector2(1.0, 0.0);
  const angleRad = -rotate * (Math.PI / 180.0);
  cosAndSin.x = Math.cos(angleRad);
  cosAndSin.y = Math.sin(angleRad);

  return cosAndSin;
}

export default caculateRot;