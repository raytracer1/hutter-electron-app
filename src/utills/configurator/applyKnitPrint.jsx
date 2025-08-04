import * as THREE from "three";

const applyKnitPrint = (
  parts,
  printTex,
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

    if (!uniforms?.knitMap || !uniforms?.useKnitPrint) {
      return;
    }

    let oldTex = uniforms.knitMap.value;
    if (oldTex) {
      oldTex.dispose();
    }
    oldTex = null;

    if (printTex) {
      printTex.colorSpace = THREE.NoColorSpace;
      printTex.wrapS = printTex.wrapT = THREE.RepeatWrapping;
      printTex.repeat.set(1, 1);
    }

    uniforms.knitMap.value = printTex;
    uniforms.knitMap.needsUpdate = true;

    uniforms.useKnitPrint.value = printTex ? 1.0 : 0.0;
    material.defines.USE_KNITPRINT = printTex ? true : false;
    material.needsUpdate = true;
  })
};

export default applyKnitPrint;