import * as THREE from "three";
import rgbaToHex from "./rgbaToHex";

const parseGradientColor = (inputColor) => {
  let colorType = 0;
  let deg = new THREE.Vector2(1.0, 0.0);
  let color = "";
  let colors = [];
  let percents = [];

  const newColor = inputColor.toLowerCase();

  if (!newColor.includes("gradient")) {
    let parsedColor = newColor.toLowerCase();
    if (parsedColor.includes("#")) {
      color = parsedColor;
    } else {
      color = rgbaToHex(parsedColor);
    }
  } else {
    const isLinear = newColor.includes("linear");
    colorType = isLinear ? 1 : 2;

    if (isLinear) {
      const angleRegex = /linear-gradient\(\s*([+-]?\d*\.?\d+)(deg)\s*,/i;
      const angleMatch = newColor.match(angleRegex);
      if (angleMatch?.[1]) {
        const angleRad = parseInt(angleMatch[1]) * (Math.PI / 180.0);
        deg.x = Math.sin(angleRad);
        deg.y = Math.cos(angleRad);
      }
    }

    const colorMatches = [
      ...newColor.matchAll(/(rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|#[0-9a-fA-F]{3,6})\s*(\d{1,3}%)/gi)
    ];
    
    colorMatches.forEach((item) => {
      let parsedColor = item[1].toLowerCase();
      colors.push(rgbaToHex(parsedColor));
      percents.push(parseInt(item[2]));
    });
  }

  return {
    type: colorType,
    color: color,
    deg: deg,
    colors: colors,
    percents: percents,
  };
};

export default parseGradientColor;