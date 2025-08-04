import { useRef, useCallback } from "react";
import loadKTX2Textures from "./loadKTX2Textures";

/* cache the texture data to avoid re fetch */
const useCachedTexture = () => {
  const cache = useRef(new Map());

  const getTexture = useCallback(async (path) => {
    if (cache.current.has(path)) {
      const texture = cache.current.get(path);
      if (texture) {
        return texture;
      }
    }

    const texture = await loadKTX2Textures(path);
    if (texture) {
      cache.current.set(path, texture);
    }

    return texture;
  }, []);

  const clearAllTextures = useCallback(() => {
    for (let [_, texture] of cache.current.entries()) {
      if (texture) {
        texture.dispose();
        texture.image = null;

        if (texture.isCompressedTexture) {
          texture.source?.data?.close?.();
        }

        texture = null;
      }
    }

    cache.current.clear();
  }, []);

  return { getTexture, clearAllTextures };
};

export default useCachedTexture;