import * as THREE from "three";

const getLogoMatTex = async (material, getLogoMaterials, getTexture) => {
  let basecolor = null;
  let normal = null;
  let aorm = null;

  if (material && material !== "" && material !== "Direct Print" &&
    material !== "Emboss" && material !== "Deboss" && material !== "Laser_Cut") {
    const response = await getLogoMaterials(material);
    
    if (response.status === 200) {
      for (const item of response.data?.data) {
        if (item?.filename === "basecolor.ktx2") {
          basecolor = await getTexture(item?.url);
          if (basecolor) {
            basecolor.colorSpace = THREE.SRGBColorSpace;
            basecolor.wrapS = basecolor.wrapT = THREE.RepeatWrapping;
          }
        } else if (item?.filename === "normal.ktx2") {
          normal = await getTexture(item?.url);
          if (normal) {
            normal.colorSpace = THREE.NoColorSpace;
            normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
          }
        } else if (item?.filename === "AORM.ktx2") {
          aorm = await getTexture(item?.url);
          if (aorm) {
            aorm.colorSpace = THREE.NoColorSpace;
            aorm.wrapS = aorm.wrapT = THREE.RepeatWrapping;
          }
        }
      }
    }
  }

  return { basecolor, normal, aorm };
}

export default getLogoMatTex;