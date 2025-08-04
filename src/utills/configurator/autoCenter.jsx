import * as THREE from "three";

const autoCenter = (
  sceneData,
  viewDistance,
  viewSetting,
  reRender
) => {
  if (!sceneData) {
    return;
  }

  const targetPosition = new THREE.Vector3();
  const meshGroup = sceneData;

  if (viewSetting) {
    targetPosition.copy(viewSetting.position);
    meshGroup.rotation.x = viewSetting.rotation.x;
    meshGroup.rotation.y = viewSetting.rotation.y;
    meshGroup.rotation.z = viewSetting.rotation.z;
  } else {
    targetPosition.set(0, 0, -viewDistance);
  }

  const totalDistance = meshGroup.position.distanceTo(targetPosition);

  const startTime = performance.now();
  let moveInterval = setInterval(() => {
    const elapsedTime = performance.now() - startTime;
    meshGroup.position.lerp(targetPosition, 0.05);
    meshGroup.updateWorldMatrix();
    const curDistance = meshGroup.position.distanceTo(targetPosition);

    let posArrive = false;

    if (curDistance <= 0 || totalDistance <= 0 ||
      (curDistance / totalDistance) < 0.001) {
      posArrive = true;
    }

    if (posArrive || elapsedTime > 5000) {
      meshGroup.position.copy(targetPosition);

      clearInterval(moveInterval);
      moveInterval = null;
    }

    reRender?.();
  }, 16);
}

export default autoCenter;