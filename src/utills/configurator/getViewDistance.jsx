const getViewDistance = (box, center, fov) => {
  const boxMaxX = Math.abs(box.max.x);
  const boxMinX = Math.abs(box.min.x);
  const boxMaxY = Math.abs(box.max.y);
  const boxMinY = Math.abs(box.min.y);
  const length = Math.max(boxMaxX, boxMinX, boxMaxY, boxMinY);

  const fovRadians = fov * Math.PI / 180;
  const distance = length / Math.tan(fovRadians / 2);

  return (distance + box.max.z);
}

export default getViewDistance;