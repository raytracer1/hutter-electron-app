import axios from "axios";
import compressImage from "./compressImage";

const extractLogoImages = async (logoImageUrls) => {
  const newLogoImages = await Promise.all(
    logoImageUrls.map(async (originUrl) =>
    {
      let curImage = {
        originUrl: originUrl,
        imageUrl: null,
      };

      try {
        const response = await axios.get(originUrl, {
          responseType: "blob",
        });

        if (response.status === 200) {
          const blob = response.data;
          const file = new File([blob], "", {
            type: blob.type,
            lastModified: new Date(),
          });
          const imageInfo = await compressImage(file, {
            maxWidth: 1024,
            maxHeight: 1024,
            quality: 1.0,
            mimeType: "image/png",
          });
          
          curImage = {
            ...curImage,
            imageUrl: URL.createObjectURL(file),
            image: imageInfo.imageData,
            hash: imageInfo.hash,
            base64ImageData: imageInfo.base64ImageData,
          };
        }
      } catch (error) {
        console.error(
          `Failed to load logo image ${originUrl}:`,
          error
        );
      }

      return curImage;
    }
  ));

  return newLogoImages;
};

export default extractLogoImages;