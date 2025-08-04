import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader.js';
import getHelperRender from "./getHelperRender";

let ktx2LoaderInstance = null;

const getKtx2Loader = () => {
  if (!ktx2LoaderInstance) {
    let renderer = getHelperRender();
    ktx2LoaderInstance = new KTX2Loader();
    ktx2LoaderInstance.setTranscoderPath(
      "/libs/basis/"
    );
    ktx2LoaderInstance.detectSupport(renderer);
  }
  return ktx2LoaderInstance;
}

const loadKTX2Textures = async (texturePath) => {
  const ktx2Loader = getKtx2Loader();

  if (texturePath && ktx2Loader) {
    return new Promise((resolve) => {
      ktx2Loader.load(
        texturePath,
        (texture) => {
          if (!texture) {
            resolve(null);
          } else {
            const renderer = getHelperRender();
            const maxTexSize = renderer.capabilities.maxTextureSize;
            if (texture.image.width <= maxTexSize && texture.image.height <= maxTexSize) {
              resolve(texture);
            } else {
              texture.dispose();
              resolve(null);
            }
          }
        },
        null,
        (e) => {
          resolve(null);
        }
      );
    });
  } else {
    return;
  }
};

export default loadKTX2Textures;