import { useRef, useCallback } from "react";
import { EXRLoader } from "three/examples/jsm/loaders/EXRLoader.js";
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader';
import getBestType from "./getBestType";
import checkIsMobile from "../checkIsMoblile";

const isMobile = checkIsMobile();
const rgbeLoader = new RGBELoader();
const exrLoader = new EXRLoader();
if (!isMobile) {
  const bestType = getBestType();
  rgbeLoader.setDataType(bestType);
  exrLoader.setDataType(bestType);
}

const loadHdriHelper = async (url) => {
  let loader = null;
  if (url.includes('.hdr')) {
    loader = rgbeLoader;
  } else if (url.includes(".exr")) {
    loader = exrLoader;
  } else {
    return null;
  }

  const texture = await loader.loadAsync(url);

  return texture;
};

const useCachedHdr = () => {
  const cache = useRef(new Map());

  const loadHdri = useCallback(async (url) => {
    if (cache.current.has(url)) {
      return cache.current.get(url);
    }

    try {
      const textrue = await loadHdriHelper(url);
      if (textrue) {
        cache.current.set(url, textrue);
      }
      return textrue;
    } catch (error) {
      return null;
    }
  }, []);

  return { loadHdri };
};

export default useCachedHdr;