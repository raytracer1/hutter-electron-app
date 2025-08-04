const clearAllPrint = (
  parts,
) => {
  if (parts?.length <= 0) {
    return;
  }

  parts.forEach((part) => {
    const node = part?.node;
    const material = node?.material;
    const uniforms = material?.userData?.shader?.uniforms;
    if (!uniforms) {
      return;
    }

    if (!uniforms?.printMap || !uniforms?.patternPrintInfo || !uniforms?.fullPrintInfo) {
      return;
    }

    let oldTex = uniforms.printMap.value;
    if (oldTex) {
      oldTex.dispose();
      if (uniforms.fullPrintInfo.value.x === 1.0) {
        if (oldTex.source) {
          oldTex.source.data = null;
        }
        oldTex.image = null;
      }
    }
    uniforms.printMap.value = null;
    uniforms.printMap.needsUpdate = true;

    uniforms.fullPrintInfo.value.x = 0.0;
    uniforms.patternPrintInfo.value.y = 0.0;
    material.defines.USE_FULLPRINT = false;
    material.defines.USE_PATTERNPRINT = false;
    material.needsUpdate = true;
  })
};

export default clearAllPrint;