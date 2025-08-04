import axios from "axios";
import { SERVER_URL } from "../../constants/constants";

const getAllPatterns = async () => {
  const allPatterns = [];

  try {
    const response = await axios.get(
      `${SERVER_URL}/api/v1/assets/patterns`
    );

    if (response.status !== 200 || !response.data) {
      return [];
    }

    const patternData = response.data;
    
    for (const category in patternData) {
      for (const item in patternData[category]) {
        const itemData = patternData[category][item];
        if (itemData?.texture) {
          allPatterns.push({
            key: category + '_' + item,
            texture: itemData.texture,
            preview: itemData?.preview,
          });
        }
      }
    }
  } catch (error) {
    console.error(error);
  }

  return allPatterns;
}

export default getAllPatterns;