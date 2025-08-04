import checkLogoMatType from "./checkLogoMatType";
import generateEmboss from "./generateEmboss";
import getLogoMatTex from "./getLogoMatTex";

const extractLogoDesigns = async (
  designOffset,
  logoDesigns,
  logoImages,
  getLogoMaterials,
  getTexture
) => {
  const newLogoDesigns = await Promise.all(
    logoDesigns.map(async (logoItem, index) =>
    {
      let imgWidth = 1024;
      let imgHeight = 1024;

      let basecolor = null;
      let normal = null;
      let aorm = null;
      let height = null;
      let heightNormal = null;

      const logoMatInfo = checkLogoMatType(logoItem?.options?.material);

      const image = logoImages?.[logoItem.imageIndex];
      if (image?.image) {
        if (logoMatInfo.logoMat.z === 1.0) {
          const logoMaps = await getLogoMatTex(
            logoItem?.options?.material,
            getLogoMaterials,
            getTexture
          );
          basecolor = logoMaps?.basecolor;
          normal = logoMaps?.normal;
          aorm = logoMaps?.aorm;
        }

        if (logoMatInfo.logoMat.w === 1.0) {
          const logoMaps = generateEmboss(
            logoItem?.options?.material,
            image.image,
            logoMatInfo.height,
            logoMatInfo.smoothness
          );
          height = logoMaps?.height;
          heightNormal = logoMaps?.heightNormal
        }

        imgWidth = image.image.width;
        imgHeight = image.image.height;
      }

      const newLogoDesign = {
        type: 0,
        textureIndex: designOffset + index,
        imageIndex: logoItem.imageIndex,
        width: imgWidth,
        height: imgHeight,
        options: {
          ...logoItem.options,
          pos: {
            x: logoItem.options.pos?.x ?? 0.5,
            y: logoItem.options.pos?.y ?? 0.5
          },
          material: {
            type: logoItem.options.material,
            basecolor: basecolor,
            normal: normal,
            aorm: aorm,
            height: height,
            heightNormal: heightNormal,
          },
        },
        swap: logoItem?.swap ?? "logo",
        lock: { ...logoItem.lock },
        inside: logoItem?.inside ?? false,
        source: logoItem?.source,
      };

      return newLogoDesign;
    }
  ));

  return newLogoDesigns;
};

export default extractLogoDesigns;