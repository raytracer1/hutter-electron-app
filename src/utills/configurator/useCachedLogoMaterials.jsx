import { useRef, useCallback } from "react";
import axios from "axios";
import { SERVER_URL } from "../../constants/constants";

const useCachedLogoMaterials = () => {
  const cache = useRef(new Map());

  const getLogoMaterials = useCallback(async (material) => {
    if (cache.current.has(material)) {
      return cache.current.get(material);
    }

    try {
      const response = await axios.get(
        `${SERVER_URL}/api/v1/print/fetchMaterial/${material}`
      );
      if (response.status === 200) {
        cache.current.set(material, response);
      }
      return response;
    } catch(error) {
      return error;
    }
  }, []);

  return getLogoMaterials;
};

export default useCachedLogoMaterials;