const checkDisconnectedParts = (object) => {
  const position = object.geometry.attributes.position.array;
  const index = object.geometry.index ? object.geometry.index.array : null;

  if (index) {
    for (let i = 0; i < index.length; i += 3) {
      const i1 = index[i] * 3;
      const i2 = index[i + 1] * 3;
      const i3 = index[i + 2] * 3;

      if (position[i1] * position[i2] < 0 || position[i1] * position[i3] < 0) {
        return false;
      }
    }
  } else {
    for (let i = 0; i < position.length; i += 9) {
      if (position[i] * position[i + 3] < 0 || position[i] * position[i + 6] < 0) {
        return false;
      }
    }
  }

  return true;
}

export default checkDisconnectedParts;