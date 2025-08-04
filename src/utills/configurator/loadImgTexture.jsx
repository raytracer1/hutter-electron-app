import getTexloader from "./getTexloader";

const loadImgTexture = async (imgUrl) => {
  const texloader = getTexloader();

  return new Promise((resolve, reject) => {
    texloader.load(
      imgUrl,
      texture => resolve(texture),
      undefined,
      error => reject(null)
    );
  });
};

export default loadImgTexture;