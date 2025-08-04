import { useRef, useCallback } from "react";
import axios from "axios";
import { SERVER_URL } from "../../constants/constants";

const useCachedMaterials = () => {
  const cache = useRef(new Map());

  const getMaterials = useCallback(async (material) => {
    if (cache.current.has(material)) {
      return cache.current.get(material);
    }

    const response = await axios.get(
      `${SERVER_URL}/api/v1/assets/material/${material}`
    );
    if (response.status === 200) {
      cache.current.set(material, response);
    }
    return response;
  }, []);

  return getMaterials;
};

export default useCachedMaterials;