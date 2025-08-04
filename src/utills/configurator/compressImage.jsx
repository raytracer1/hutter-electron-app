import { sha256 } from 'js-sha256';
const calculateSize = (img, options) => {
  let width = img.width;
  let height = img.height;

  if (width > options.maxWidth) {
    height = height * (options.maxWidth / width);
    width = options.maxWidth;
  }

  if (height > options.maxHeight) {
    width = width * (options.maxHeight / height);
    height = options.maxHeight;
  }

  return [Math.round(width), Math.round(height)];
}

const generateImageHash = async (imageData) => {
  const hashBuffer = await sha256(imageData.data);
  return hashBuffer;
};

const compressImage = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const dataURL = e.target.result;
        const img = new Image();

        img.onload = async () => {
          const [newWidth, newHeight] = calculateSize(img, options);
          let canvas = document.createElement('canvas');
          canvas.width = newWidth;
          canvas.height = newHeight;
          let ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, newWidth, newHeight);

          const imageData = ctx.getImageData(0, 0, newWidth, newHeight);
          const hash = await generateImageHash(imageData);
          const compressedDataURL = canvas.toDataURL(
            options.mimeType || 'image/png',
            options.quality || 0.7
          );

          canvas.toBlob(
            blob => {
              const blobUrl = URL.createObjectURL(blob);
              ctx = null;
              canvas.width = 1;
              canvas.height = 1;
              canvas = null;

              resolve({
                imageUrl: blobUrl,
                imageData: imageData,
                hash: hash,
                base64ImageData: compressedDataURL,
              });
            },
            options.mimeType || 'image/png',
            options.quality || 0.7
          );
        };

        img.onerror = () => reject(new Error('Image failed to load.'));
        img.src = dataURL;
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error('FileReader failed to read file.'));
    reader.readAsDataURL(file);
  });
};

export default compressImage;