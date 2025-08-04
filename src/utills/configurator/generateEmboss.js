const HEIGHT_RES = 512;

function generateGaussianKernel(radius) {
  const sigma = radius / 2;
  const kernelSize = radius * 2 + 1;
  let kernel = new Float32Array(kernelSize);

  let sum = 0;
  for (let i = -radius; i <= radius; i++) {
    const value = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel[radius + i] = value;
    sum += value;
  }

  for (let i = 0; i < kernelSize; i++) {
    kernel[i] /= sum;
  }

  return kernel;
}

function applyGaussianBlur(mask, width, height, radius) {
  let kernel = generateGaussianKernel(radius);
  let tempMask = new Float32Array(mask.length);
  let blurredMask = new Float32Array(mask.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      let weightSum = 0;

      for (let k = -radius; k <= radius; k++) {
        const sampleX = Math.min(width - 1, Math.max(0, x + k));
        const weight = kernel[radius + k];
        sum += mask[y * width + sampleX] * weight;
        weightSum += weight;
      }

      tempMask[y * width + x] = sum / weightSum;
    }
  }

  for (let x = 0; x < width; x++) {
    for (let y = 0; y < height; y++) {
      let sum = 0;
      let weightSum = 0;

      for (let k = -radius; k <= radius; k++) {
          const sampleY = Math.min(height - 1, Math.max(0, y + k));
          const weight = kernel[radius + k];
          sum += tempMask[sampleY * width + x] * weight;
          weightSum += weight;
      }

      blurredMask[y * width + x] = sum / weightSum;
    }
  }

  kernel = null;
  tempMask = null;

  return blurredMask;
}

function cloneImageData(imageData) {
  return new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height
  );
}

function generateHeight(type, imageData, featherRadius) {
  const newImageData = cloneImageData(imageData);
  const { width, height, data } = newImageData;

  let alphaMask = new Float32Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const alpha = data[index + 3] / 255;
      alphaMask[y * width + x] = alpha > 0 ? 1 : 0;
    }
  }

  let blurredMask = applyGaussianBlur(alphaMask, width, height, featherRadius);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4;
      const originalAlpha = data[index + 3] / 255;
      const featheredAlpha = blurredMask[y * width + x];
      const alpha = Math.round(originalAlpha * featheredAlpha * 255);
      let height = type === "Deboss" ? 255 - alpha : alpha;
      height = height > 255 ? 255 : height;
      height = height < 0 ? 0 : height;
      data[index + 0] = height;
      data[index + 1] = height;
      data[index + 2] = height;
      data[index + 3] = 255;
    }
  }

  alphaMask = null;
  blurredMask = null;

  return newImageData;
}

function generateNormalMapFromHeightMap(heightData, scale = 10) {
  const { width, height, data } = heightData;
  const normals = new Uint8ClampedArray(data.length);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const getHeight = (x, y) => {
        let wrapX = x < 0 ? 0 : x;
        wrapX = wrapX > width - 1 ? width - 1: wrapX;
        let wrapY = y < 0 ? 0 : y;
        wrapY = wrapY > height - 1 ? height - 1 : wrapY;

        const i = (wrapY * width + wrapX) * 4;
        return data[i] / 255;
      };

      const hL = getHeight(x - 1, y);
      const hR = getHeight(x + 1, y);
      const hT = getHeight(x, y - 1);
      const hB = getHeight(x, y + 1);

      const dx = (hR - hL) * scale;
      const dy = (hT - hB) * scale;
      const dz = 1.0;

      const mag = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const nx = dx / mag;
      const ny = dy / mag;
      const nz = dz / mag;

      const index = (y * width + x) * 4;
      normals[index] = Math.round((nx * 0.5 + 0.5) * 255);
      normals[index + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normals[index + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normals[index + 3] = (nx === 0 && ny === 0) ? 0 : 255;
    }
  }

  return new ImageData(normals, width, height);
}

const downLoad = (name, imageData) => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = imageData.width;
  canvas.height = imageData.height;

  ctx.putImageData(imageData, 0, 0);

  const link = document.createElement('a');
  link.download = `${name}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

const generateEmboss = (type, imageData) => {
  const { width, height } = imageData;
  let tempCanvas = new OffscreenCanvas(width, height);
  let tempCtx = tempCanvas.getContext('2d');
  tempCtx.putImageData(imageData, 0, 0);

  const imageScale = Math.min(
    HEIGHT_RES / width,
    HEIGHT_RES / height
  );
  const scaledWidth = Math.floor(width * imageScale * 0.99);
  const scaledHeight = Math.floor(height * imageScale * 0.99);
  const dx = Math.floor((HEIGHT_RES - scaledWidth) / 2);
  const dy = Math.floor((HEIGHT_RES - scaledHeight) / 2);

  let canvas = new OffscreenCanvas(HEIGHT_RES, HEIGHT_RES);
  let ctx = canvas.getContext('2d');

  ctx.drawImage(tempCanvas,
    0, 0,
    width, height,
    dx, dy,
    scaledWidth, scaledHeight
  );
  let newImageData = ctx.getImageData(0, 0, HEIGHT_RES, HEIGHT_RES);

  const radius = 10;
  const heightImageData = generateHeight(type, newImageData,
    radius);

  // downLoad("height", heightImageData);

  const scale = 10;
  const normalImageData = generateNormalMapFromHeightMap(
    heightImageData, scale
  );

  // downLoad("normal", normalImageData);

  tempCtx = null;
  tempCanvas.width = 1;
  tempCanvas.height = 1;
  tempCanvas = null;

  ctx = null;
  canvas.width = 1;
  canvas.height = 1;
  canvas = null;
  newImageData = null;

  return {
    height: heightImageData,
    heightNormal: normalImageData,
  }
};

export default generateEmboss;