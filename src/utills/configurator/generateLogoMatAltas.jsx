import * as THREE from "three";
import {
  MAX_LOGO_ALTAS_DIVIDE,
  MAX_LOGO_ALTAS_MAT_RESOLUTION,
  MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
} from "../../constants/constants";
import ktx2Image from "./ktx2Image";
import checkIsMobile from "../checkIsMoblile";

const Texture_Map = new Map();

const getTextureObj = (type) => {
  let textureObj = null;
  if (Texture_Map.has(type)) {
    textureObj = Texture_Map.get(type);
  } else {
    const canvas = document.createElement('canvas');
    canvas.width = MAX_LOGO_ALTAS_MAT_RESOLUTION;
    canvas.height = MAX_LOGO_ALTAS_MAT_RESOLUTION;
    const ctx = canvas.getContext('2d');
    const texture = new THREE.CanvasTexture(canvas);
    if (type === "basecolor") {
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

  return textureObj;
}

export const generateLogoMatAltas = (type, textureIndex, ktx2Texture) => {
  const textureObj = getTextureObj(type);
  const isMobile = checkIsMobile();

  if (ktx2Texture && ktx2Texture.image) {
    const width = isMobile ?
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION :
      ktx2Texture.image.width;
    const height = isMobile ?
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION :
      ktx2Texture.image.height;
    let pixels = new Uint8Array(width * height * 4);
    let imageData = new ImageData(new Uint8ClampedArray(pixels), width, height);
    ktx2Image(ktx2Texture, imageData);

    let originCanvas = new OffscreenCanvas(width, height);
    let ctx = originCanvas.getContext('2d');

    ctx.putImageData(imageData, 0, 0);
    pixels = null;
    imageData = null;

    const j = textureIndex % MAX_LOGO_ALTAS_DIVIDE;
    const i = (textureIndex - j) / MAX_LOGO_ALTAS_DIVIDE;

    /* clear */
    textureObj.ctx.clearRect(j * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      i * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION
    );

    /* draw */
    textureObj.ctx.drawImage(originCanvas,
      0, 0,
      originCanvas.width,
      originCanvas.height,
      j * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      i * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
    );

    ctx = null;
    originCanvas.width = 1;
    originCanvas.height = 1;
    originCanvas = null;
  }

  return textureObj.texture;
}

export const generateLogoMatAltasWithData = (type, textureIndex, imageData) => {
  const textureObj = getTextureObj(type);

  if (imageData) {
    let originCanvas = new OffscreenCanvas(imageData.width, imageData.height);
    let ctx = originCanvas.getContext('2d');

    ctx.putImageData(imageData, 0, 0);

    const j = textureIndex % MAX_LOGO_ALTAS_DIVIDE;
    const i = (textureIndex - j) / MAX_LOGO_ALTAS_DIVIDE;

    /* clear */
    textureObj.ctx.clearRect(j * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      i * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION
    );

    /* draw */
    textureObj.ctx.drawImage(originCanvas,
      0, 0,
      originCanvas.width,
      originCanvas.height,
      j * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      i * MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
      MAX_LOGO_ALTAS_MAT_SINGLE_RESOLUTION,
    );

    ctx = null;
    originCanvas.width = 1;
    originCanvas.height = 1;
    originCanvas = null;
  }

  return textureObj.texture;
}