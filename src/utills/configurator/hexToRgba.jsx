import isValidHexColor from "./isValidHexColor";

const hexToRgba = (hex, alpha = 1) => {
  if (!hex) {
    return null;
  }

  if (!isValidHexColor(hex)) {
    return null;
  }

  const sanitizedHex = hex.toString(16).replace('#', '');
  
  const fullHex = sanitizedHex.length === 3 
    ? sanitizedHex.split('').map(c => c + c).join('')
    : sanitizedHex;

  const r = parseInt(fullHex.substring(0, 2), 16);
  const g = parseInt(fullHex.substring(2, 4), 16);
  const b = parseInt(fullHex.substring(4, 6), 16);

  return `rgb(${r}, ${g}, ${b})`;
};

export default hexToRgba;