const getTextSize = (text, font) => {
  let canvas = document.createElement('canvas');
  let context = canvas.getContext('2d');
  context.font = font;

  let metrics = null
  if (text && text.length > 0) {
    metrics = context.measureText(text);
  } else {
    metrics = context.measureText("M");
  }

  const width = Math.ceil(metrics.width);
  const height = Math.ceil(metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent);
  const ascent = Math.ceil(metrics.actualBoundingBoxAscent);

  context = null;
  canvas.width = 1;
  canvas.height = 1;
  canvas = null;

  return { width, height, ascent };
}

export default getTextSize;