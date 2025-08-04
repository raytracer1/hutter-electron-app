import * as THREE from "three";
import getTextSize from "./getTextSize";
import {
  MAX_LOGO_ALTAS_DIVIDE,
  MAX_LOGO_ALTAS_RESOLUTION,
  MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
  TEXT_FONT,
  TEXT_PADDING,
} from "../../constants/constants";

const cloneImageData = (imageData) => {
  return new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
}

const Texture_Map = new Map();

const getTextureObj = (type) => {
  let textureObj = null;

  if (Texture_Map.has(type)) {
    textureObj = Texture_Map.get(type);
  } else {
    const canvas = document.createElement('canvas');
    canvas.width = MAX_LOGO_ALTAS_RESOLUTION;
    canvas.height = MAX_LOGO_ALTAS_RESOLUTION;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);

    if (type === "color") {
      texture.colorSpace = THREE.SRGBColorSpace;
    } else {
      texture.colorSpace = THREE.NoColorSpace;
    }

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.flipY = false;
    texture.repeat.set(1, 1);

    texture.generateMipmaps = false;
    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;

    textureObj = {
      canvas: canvas,
      ctx: ctx,
      texture: texture,
    }

    Texture_Map.set(type, textureObj);
  }

  return textureObj
}

export const generateLogoAltas = (type, textureIndex, imageData) => {
  let textureObj = getTextureObj(type);

  const xIndex = textureIndex % MAX_LOGO_ALTAS_DIVIDE;
  const yIndex = (textureIndex - xIndex) / MAX_LOGO_ALTAS_DIVIDE;

  /* clear */
  textureObj.ctx.clearRect(xIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    yIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION
  );

  if (imageData) {
    let newImageData = cloneImageData(imageData);
    const { width, height } = newImageData;

    let originCanvas = new OffscreenCanvas(width, height);
    let originCtx = originCanvas.getContext('2d');
    originCtx.putImageData(newImageData, 0, 0);

    let xOffset = 0;
    let yOffset = 0;
    if (width > height) {
      yOffset = Math.floor((1 - height / width) * MAX_LOGO_ALTAS_SINGLE_RESOLUTION / 2);
    } else {
      xOffset = Math.floor((1 - width / height) * MAX_LOGO_ALTAS_SINGLE_RESOLUTION / 2);
    }

    /* draw */
    textureObj.ctx.drawImage(originCanvas,
      0, 0,
      originCanvas.width, originCanvas.height,
      xIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION + xOffset,
      yIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION + yOffset,
      MAX_LOGO_ALTAS_SINGLE_RESOLUTION - 2 * xOffset,
      MAX_LOGO_ALTAS_SINGLE_RESOLUTION - 2 * yOffset,
    );

    newImageData = null;
    originCtx = null;
    originCanvas.width = 1;
    originCanvas.height = 1;
    originCanvas = null;
  }

  return textureObj.texture;
}

export const generateTextAltas = (textureIndex, textStr) => {
  let textureObj = getTextureObj("color");
  
  const padding = TEXT_PADDING;
  const { width, height, ascent } = getTextSize(textStr, TEXT_FONT);
  const textWidth = width + padding;
  const textHeight = height + padding;
  let originCanvas = new OffscreenCanvas(
    textWidth, textHeight
  );
  let originCtx = originCanvas.getContext('2d');
  originCtx.font = TEXT_FONT;
  originCtx.textAlign = 'left';
  originCtx.textBaseline = 'alphabetic';
  originCtx.fillText(textStr, padding / 2, padding / 2 + ascent);

  const xIndex = textureIndex % MAX_LOGO_ALTAS_DIVIDE;
  const yIndex = (textureIndex - xIndex) / MAX_LOGO_ALTAS_DIVIDE;
  let xOffset = 0;
  let yOffset = 0;

  if (textWidth > textHeight) {
    yOffset = Math.floor((1 - textHeight / textWidth) * MAX_LOGO_ALTAS_SINGLE_RESOLUTION / 2);
  } else {
    xOffset = Math.floor((1 - textWidth / textHeight) * MAX_LOGO_ALTAS_SINGLE_RESOLUTION / 2);
  }

  /* clear */
  textureObj.ctx.clearRect(xIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    yIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION
  );

  /* draw */
  textureObj.ctx.drawImage(originCanvas,
    0, 0,
    originCanvas.width, originCanvas.height,
    xIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION + xOffset,
    yIndex * MAX_LOGO_ALTAS_SINGLE_RESOLUTION + yOffset,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION - 2 * xOffset,
    MAX_LOGO_ALTAS_SINGLE_RESOLUTION - 2 * yOffset,
  );

  originCtx = null;
  originCanvas.width = 1;
  originCanvas.height = 1;
  originCanvas = null;

  return textureObj.texture;
}