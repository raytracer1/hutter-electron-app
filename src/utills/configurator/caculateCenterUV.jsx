
import * as THREE from "three";
import setFromObjectX from "./setFromObjectX";
import checkDisconnectedParts from "./checkDisconnectedParts";

const caculateCenterUV = (objects, object, box) => {
  let curBox = null;

  if (checkDisconnectedParts(object)) {
    curBox = setFromObjectX(object);
  } else {
    curBox = new THREE.Box3().setFromObject(object);
  }

  const center = new THREE.Vector3();
  curBox.getCenter(center);

  let closestDistance = Infinity;
  let closestNormal = new THREE.Vector3();
  let closestVertex = new THREE.Vector3();
  let closetUv = new THREE.Vector2();

  object.traverse((child) => {
    if (child.isMesh && child.geometry) {
      const positionAttribute = child.geometry.attributes.position;
      const normalAttribute = child.geometry.attributes.normal;
      const uvAttribute = child.geometry.attributes.uv;
      const matrixWorld = child.matrixWorld;

      for (let i = 0; i < positionAttribute.count; i++) {
        let vertex = new THREE.Vector3(
          positionAttribute.getX(i),
          positionAttribute.getY(i),
          positionAttribute.getZ(i),
        );
        vertex.applyMatrix4(matrixWorld);

        if (!curBox.containsPoint(vertex)) {
          continue;
        }

        let distance = vertex.distanceTo(center);
        if (distance < closestDistance) {
          closestDistance = distance;

          closetUv.set(
            uvAttribute.getX(i),
            uvAttribute.getY(i),
          );

          if (normalAttribute) {
            closestNormal.set(
              normalAttribute.getX(i),
              normalAttribute.getY(i),
              normalAttribute.getZ(i)
            );
            closestVertex.set(vertex.x, vertex.y, vertex.z)
            closestNormal.transformDirection(matrixWorld);
          }
        }
      }
    }
  });

  let closestAngle = Infinity;
  let closetIndex = -1;

  const directions = [
    new THREE.Vector3(1, 0, 0), new THREE.Vector3(-1, 0, 0),
    new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, -1, 0),
    new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 0, -1)
  ];

  for (let index = 0; index < 3; index++) {
    const disAngle0 = directions[index * 2].angleTo(closestNormal);
    const disAngle1 = directions[index * 2 + 1].angleTo(closestNormal);
    if (disAngle0 < closestAngle || disAngle1 < closestAngle) {
      closestAngle = disAngle0 < disAngle1 ? disAngle0 : disAngle1;
      closetIndex = index;
    }
  }

  const curPlaneCenter = [
    new THREE.Vector3(box.max.x + 1, center.y, center.z),
    new THREE.Vector3(box.min.x - 1, center.y, center.z),
    new THREE.Vector3(center.x, box.max.y + 1, center.z),
    new THREE.Vector3(center.x, box.min.y - 1, center.z),
    new THREE.Vector3(center.x, center.y, box.max.z + 1),
    new THREE.Vector3(center.x, center.y, box.min.z - 1),
  ];

  const raycaster = new THREE.Raycaster();
  raycaster.set(curPlaneCenter[closetIndex * 2], directions[closetIndex * 2 + 1]);
  const intersects = raycaster.intersectObjects(objects, true);
  const intersect = raycaster.intersectObject(object, true);
  let viewDir = null;
  let planeCenter = 0;
  if (intersects.length > 0 && intersect.length > 0 &&
      intersect[0].distance > intersects[0].distance) {
    viewDir = directions[closetIndex * 2 + 1];
    planeCenter = curPlaneCenter[closetIndex * 2 + 1];
  } else {
    viewDir = directions[closetIndex * 2];
    planeCenter = curPlaneCenter[closetIndex * 2];
  }

  let planeDistance = Math.floor(planeCenter.distanceTo(closestVertex));
  let viewNormal = null;

  if (viewDir.dot(closestNormal) < 0) {
    viewNormal = closestNormal.clone();
  } else {
    viewNormal = closestNormal.clone().multiplyScalar(-1);
  }

  viewNormal.normalize();

  const startOrigin = closestVertex.clone().add(
    viewNormal.clone().multiplyScalar(-planeDistance)
  );

  raycaster.set(startOrigin, viewNormal);
  const uvIntersect = raycaster.intersectObject(object, true);
  if (uvIntersect.length > 0) {
    return uvIntersect[0].uv;
  } else {
    return closetUv;
  }
}

export default caculateCenterUV;