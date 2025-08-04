const rgbaToHex = (rgba) => {
  const rgbTemp = rgba;
  const rgbRegex = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/i;
  const rgbResult = rgbTemp.match(rgbRegex);

  const rgbaTemp = rgba;
  const rgbaRegex = /^rgba?\((\d+),\s*(\d+),\s*(\d+),\s*(\d*\.?\d+)\)$/i;
  const rgbaResult = rgbaTemp.match(rgbaRegex);

  if (!rgbResult && !rgbaResult) {
    return null;
  }

  let result = null;
  if (rgbResult) {
    result = rgbResult;
  } else {
    result = rgbaResult;
  }

  let r = parseInt(result[1], 10);
  let g = parseInt(result[2], 10);
  let b = parseInt(result[3], 10);

  const hex = `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1).toUpperCase()}`;

  return hex;
}

export default rgbaToHex;