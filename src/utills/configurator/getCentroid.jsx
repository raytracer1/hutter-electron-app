import * as THREE from "three";

const getCentroid = (geometry) => {
  const positionAttribute = geometry.attributes.position;
  const centroid = new THREE.Vector3();
  let totalVertices = positionAttribute.count;

  for (let i = 0; i < totalVertices; i++) {
    centroid.x += positionAttribute.getX(i);
    centroid.y += positionAttribute.getY(i);
    centroid.z += positionAttribute.getZ(i);
  }

  centroid.divideScalar(totalVertices);

  return centroid;
}

export default getCentroid;