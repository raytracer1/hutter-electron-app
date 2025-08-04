import * as THREE from "three";
const caculateUvInfo = (node) => {
  const curBox = new THREE.Box3().setFromObject(node);
  const center = new THREE.Vector3();
  curBox.getCenter(center);

  let closestDistance = Infinity;

  const linearInfo = new THREE.Vector4(0.0, 0.0, 1.0, 1.0);
  const radialInfo = new THREE.Vector4(0.0, 0.0, 1.0, 0.0);

  const positionAttribute = node?.geometry?.attributes?.position;
  const uvAttribute = node?.geometry?.attributes?.uv;
  const matrixWorld = node.matrixWorld;

  if (uvAttribute) {
    let minUvX = 1.0;
    let minUvY = 1.0;
    let maxUvX = 0.0;
    let maxUvY = 0.0;

    for (let i = 0; i < uvAttribute.count; i++) {
      const uvX = uvAttribute.getX(i);
      const uvY = uvAttribute.getY(i);
      minUvX = uvX < minUvX ? uvX : minUvX;
      maxUvX = uvX > maxUvX ? uvX : maxUvX;
      minUvY = uvY < minUvY ? uvY : minUvY;
      maxUvY = uvY > maxUvY ? uvY : maxUvY;
    }

    linearInfo.x = minUvX;
    linearInfo.y = minUvY;

    if (maxUvX - minUvX !== 0) {
      linearInfo.z = 1 / (maxUvX - minUvX);
    }
    if (maxUvY - minUvY !== 0) {
      linearInfo.w = 1 / (maxUvY - minUvY);
    }

    const length = new THREE.Vector2(maxUvX - minUvX, maxUvY - minUvY).length();
    if (length !== 0.0) {
      radialInfo.z = 2 / length;
    }
  }

  for (let i = 0; i < positionAttribute.count; i++) {
    let vertex = new THREE.Vector3(
      positionAttribute.getX(i),
      positionAttribute.getY(i),
      positionAttribute.getZ(i),
    );
    vertex.applyMatrix4(matrixWorld);

    let distance = vertex.distanceTo(center);
    if (distance < closestDistance) {
      closestDistance = distance;

      radialInfo.x = uvAttribute.getX(i);
      radialInfo.y = uvAttribute.getY(i);
    }
  }

  return { linearInfo, radialInfo };
};

export default caculateUvInfo;