const extractColor = (
  designItem,
  radialInfo
) => {
  const newColorDeisgn = {
    key: designItem.key,
    color: "rgba(255,255,255,1)",
    gradientPosition: null,
  };

  if (designItem?.color) {
    newColorDeisgn.color = designItem.color;
  }

  if (designItem?.colorInfo?.color) {
    newColorDeisgn.color = designItem.colorInfo.color; 
  }

  const gradientPosition = designItem?.colorInfo?.gradientPosition;
  if (gradientPosition) {
    newColorDeisgn.gradientPosition = {
      x: gradientPosition.x,
      y: gradientPosition.y
    }
  } else {
    newColorDeisgn.gradientPosition = {
      x: radialInfo.x,
      y: radialInfo.y,
    };
  }

  return newColorDeisgn;
};

export default extractColor;