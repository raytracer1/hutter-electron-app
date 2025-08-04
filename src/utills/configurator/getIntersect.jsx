const getIntersect = (sceneObject, curPos, raycaster) => {
  const camera = sceneObject.getCamera();
  const sceneData = sceneObject.getSceneData();
  let meshGroup = null;
  for (const child of sceneData?.children) {
    if (child.visible) {
      meshGroup = child;
      break;
    }
  };

  let intersect = null;
  let rect = null;
  if (!camera || !sceneData || !meshGroup) {
    return { intersect, meshGroup, rect };
  }

  const canvas = sceneObject.getCanvas();
  rect = canvas.getBoundingClientRect();

  const mouseX = ((curPos.x - rect.left) / rect.width) * 2 - 1;
  const mouseY = -((curPos.y - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(
    { x: mouseX, y: mouseY },
    camera
  );
  const intersects = raycaster.intersectObject(
    meshGroup,
    true
  );

  const filterIntersets = intersects.filter(
    (item) => item?.object.visible === true
  );

  if (filterIntersets.length > 0) {
    intersect = filterIntersets[0];
  }

  return { intersect, meshGroup, rect };
}

export default getIntersect;