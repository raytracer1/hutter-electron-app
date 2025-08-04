import * as THREE from "three";
import ktx2Image from "./ktx2Image";
import getHelperRender from "./getHelperRender";
import {
  MAX_FULL_PRINT_ALTAS_RESOLUTION,
} from "../../constants/constants";

const generateFullPrintAltas = (ktx2Textures) => {
  if (!ktx2Textures) {
    return null;
  }

  if (!Array.isArray(ktx2Textures)) {
    return null;
  }

  const ktx2Count = ktx2Textures?.length;
  if (ktx2Count <= 0) {
    return null;
  }

  let fullPrintRes = MAX_FULL_PRINT_ALTAS_RESOLUTION;
  const renderer = getHelperRender();
  const maxTexSize = renderer.capabilities.maxTextureSize;
  if (maxTexSize < fullPrintRes) {
    fullPrintRes = maxTexSize;
  }

  let canvas = document.createElement('canvas');
  canvas.width = fullPrintRes;
  canvas.height = fullPrintRes;
  let ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.flipY = false;
  texture.repeat.set(1, 1);

  let divide = 2;
  if (ktx2Count > 4) {
    divide = 4;
  }
  let singleRes = fullPrintRes / divide;

  const width = singleRes;
  const height = singleRes;
  let originCanvas = new OffscreenCanvas(width, height);
  let originCtx = originCanvas.getContext('2d');
  let altasCount = 0;
  let pixels = new Uint8Array(width * height * 4);
  let imageData = new ImageData(new Uint8ClampedArray(pixels), width, height);
  for (let textureIndex = 0; textureIndex < ktx2Count; textureIndex++) {
    if (!ktx2Textures[textureIndex].image) {
      continue;
    }
    altasCount++;

    ktx2Image(ktx2Textures[textureIndex], imageData);
    originCtx.clearRect(0, 0, width, height);
    originCtx.putImageData(imageData, 0, 0);

    const j = textureIndex % divide;
    const i = (textureIndex - j) / divide;

    /* clear */
    ctx.clearRect(j * singleRes,
      i * singleRes,
      singleRes,
      singleRes
    );

    /* draw */
    ctx.drawImage(originCanvas,
      0, 0,
      originCanvas.width,
      originCanvas.height,
      j * singleRes,
      i * singleRes,
      singleRes,
      singleRes,
    );
  }

  pixels = null;
  imageData = null;
  originCtx = null;
  originCanvas.width = 1;
  originCanvas.height = 1;
  originCanvas = null;

  ctx = null;
  canvas = null;

  return {
    divide: divide,
    texture: texture,
    altasCount: altasCount,
  };
}

export default generateFullPrintAltas;