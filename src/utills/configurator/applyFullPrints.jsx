const applyFullPrints = (
  parts,
  printTex,
  altasCount,
  printDivide,
  printColors,
) => {
  let printMap = printTex;
  const fullPrintDivide = printDivide;
  const fullPrintDivideP = Number((1.0 / printDivide).toFixed(2));

  parts.forEach((part) => {
    let node = part?.node;

    const material = node?.material;
    const uniforms = material?.userData?.shader?.uniforms;
    if (!uniforms) {
      return;
    }

    if (!uniforms?.printMap || !uniforms?.fullPrintInfo || !uniforms?.patternPrintInfo) {
      return;
    }

    let oldTex = uniforms.printMap.value;
    if (oldTex) {
      oldTex.dispose();
      /* release full print altas texture image draw by canvas */
      if (uniforms.fullPrintInfo.value.x === 1.0 && uniforms.fullPrintInfo.value.y > 1) {
        if (oldTex.source) {
          oldTex.source.data = null;
        }
        oldTex.image = null;
      }
    }
    oldTex = null;

    uniforms.printMap.value = printMap;
    uniforms.printMap.needsUpdate = true;

    uniforms.fullPrintInfo.value.x = 1.0;
    uniforms.fullPrintInfo.value.y = altasCount;
    uniforms.fullPrintInfo.value.z = fullPrintDivide;
    uniforms.fullPrintInfo.value.w = fullPrintDivideP;

    uniforms.patternPrintInfo.value.y = 0.0;

    /* update colors */
    const printColorUniforms = uniforms?.printColors;
    if (printColorUniforms && printColors?.length > 0) {
      for (let i = 0; i < printColorUniforms.value.length && i < printColors.length; i++) {
        printColorUniforms.value[i].set(printColors[i]);
      }
      printColorUniforms.needsUpdate = true;
    }

    material.defines.USE_FULLPRINT = true;
    material.defines.FULLPRINTCOUNT = altasCount;
    material.defines.USE_PATTERNPRINT = false;
    material.needsUpdate = true;
  })
};

export default applyFullPrints;