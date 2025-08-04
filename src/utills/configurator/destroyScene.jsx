const disposeMaterial = (material) => {
  Object.keys(material).forEach((prop) => {
    let value = material[prop];
    if (value?.isTexture) {
      value.dispose();

      value.image = null;

      if (value.isCompressedTexture) {
        value.source?.data?.close?.();
      }

      value = null;
    }
  });

  material.dispose();
}

const destroyScene = (scene) => {
  scene.traverse((child) => {
    if (child.isMesh) {
      if (child.geometry) {
        child.geometry.dispose();
      }

      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach((material) => disposeMaterial(material));
        } else {
          disposeMaterial(child.material);
        }
      }
    }

    if (child.dispose) child.dispose();
  });

  scene.clear();
  scene = null;
}

export default destroyScene;