import * as THREE from "three";

const isValidHexColor = (hexString) => {
  if (!/^#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})$/.test(hexString)) {
    return false;
  }

  try {
    const color = new THREE.Color(hexString);
    const actualHex = '#' + color.getHexString().toUpperCase();
    let normalizedInput = hexString.toUpperCase();

    if (normalizedInput.length === 4) {
      normalizedInput = '#' +
        normalizedInput[1].repeat(2) +
        normalizedInput[2].repeat(2) +
        normalizedInput[3].repeat(2);
    }

    return actualHex === normalizedInput;
  } catch (e) {
    return false;
  }
}

export default isValidHexColor;