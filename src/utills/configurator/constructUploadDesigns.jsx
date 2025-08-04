const constructUploadDesigns = (
  isProductLogo, logoImages, logoDesigns, patternDesigns
) => {
  const images = [];
  const imagesUpload = [];
  const designsUpload = [];
  const patternsUpload = [];

  if (logoImages.length <= 0) {
    return {
      logoImages: [],
      logoDesigns: [],
      patternDesigns: [ ...patternDesigns ],
    }
  }

  logoDesigns.forEach((logoItem, i) => {
    if (
      typeof logoItem.imageIndex !== "number" ||
      logoItem.imageIndex >= logoImages.length
    ) {
      console.warn(`Invalid imageIndex at logoOption ${i}:`, logoItem);
      return;
    }

    let newImageIndex = -1;
    if (logoItem.imageIndex >= 0) {
      newImageIndex = images.findIndex(
        (imageItem) => imageItem?.originIndex === logoItem.imageIndex
      );

      const imageData = logoImages[logoItem.imageIndex];
      if (newImageIndex === -1 && imageData) {
        images.push({
          originIndex: logoItem.imageIndex,
        });
        imagesUpload.push(imageData?.base64ImageData || "");
        newImageIndex = images.length - 1;
      }
    }

    const designUpload = {
      type: 0,
      imageIndex: newImageIndex,
      options: {
        scale: logoItem.options.scale,
        rotate: logoItem.options.rotate,
        pos: { ...logoItem.options.pos },
        material: logoItem?.options?.material?.type ?? "",
        color: logoItem?.options?.color,
      },
    };

    if (isProductLogo) {
      designUpload.swap = logoItem?.swap ?? "logo";
      designUpload.lock = { ...logoItem.lock };
      designUpload.inside = logoItem?.inside ?? false;
    }

    designsUpload.push(designUpload);
  });

  patternDesigns.forEach((patternItem, i) => {
    if (patternItem.type === 0) {
      patternsUpload.push({
        ...patternItem,
      });
      return;
    }

    if (
      typeof patternItem.key !== "number" ||
      patternItem.key >= logoImages.length 
    ) {
      console.warn(`Invalid imageIndex at pattern ${i}:`, patternItem);
      return;
    }

    let newImageIndex = images.findIndex(
      (imageItem) => imageItem?.originIndex === patternItem.key
    );

    if (newImageIndex === -1) {
      const imageData = logoImages[patternItem.key];
      images.push({
        originIndex: patternItem.key,
      });
      imagesUpload.push(imageData?.base64ImageData || "");
      newImageIndex = images.length - 1;
    }
    patternsUpload.push({
      ...patternItem,
      key: newImageIndex,
    });
  });

  return {
    logoImages: imagesUpload,
    logoDesigns: designsUpload,
    patternDesigns: patternsUpload,
  }
};

export default constructUploadDesigns;