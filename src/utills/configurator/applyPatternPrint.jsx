import * as THREE from "three";
import caculateRot from "./caculateRot";

const applyPatternPrint = (
  part,
  printTex,
  patternInfo,
) => {
  const node = part?.node;
  const material = node?.material;
  const uniforms = material?.userData?.shader?.uniforms;
  if (!uniforms) {
    return;
  }

  if (!uniforms?.printMap || !uniforms?.fullPrintInfo || !uniforms?.patternPrintInfo) {
    return;
  }

  if (printTex) {
    printTex.colorSpace = THREE.SRGBColorSpace;
    printTex.wrapS = printTex.wrapT = THREE.RepeatWrapping;
    printTex.generateMipmaps = false;
    printTex.minFilter = THREE.LinearFilter;
    printTex.magFilter = THREE.LinearFilter;
    printTex.repeat.set(1, 1);
    if (patternInfo.type === 1) {
      printTex.flipY = false;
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

    printTex.needsUpdate = true;
    uniforms.printMap.value = printTex;

    uniforms.fullPrintInfo.value.x = 0.0;

    uniforms.patternPrintInfo.value.y = 1.0;
    uniforms.patternPrintInfo.value.z = patternInfo.type;
    uniforms.patternPrintInfo.value.w = patternInfo.scale;

    uniforms.patternPrintPosRot.value.x = patternInfo.pos.x;
    uniforms.patternPrintPosRot.value.y = patternInfo.pos.y;
    const rotValue = caculateRot(patternInfo.rotate);
    uniforms.patternPrintPosRot.value.z = rotValue.x;
    uniforms.patternPrintPosRot.value.w = rotValue.y;

    const printColors = uniforms?.printColors;

    if (printColors && patternInfo?.color) {
      /* update color */
      printColors.value[0].set(patternInfo.color);
      printColors.needsUpdate = true;
    }

    material.defines.USE_FULLPRINT = false;
    material.defines.USE_PATTERNPRINT = true;
    material.needsUpdate = true;
  }
};

export default applyPatternPrint;