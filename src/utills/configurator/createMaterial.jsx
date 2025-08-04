import * as THREE from "three";
import { applyCustomPhysicalShader } from "../../components/Configurator/Scene/Model/CustomPhysicalShader";
import caculateRot from "./caculateRot";
import parseGradientColor from "./parseGradientColor";
import checkMaterialTransparentType from "./checkMaterialTransparentType";
import getTexloader from "./getTexloader";
import {
  LOGO_TYPES,
  MAX_LOGO_ALTAS_COUNT,
  MAX_LOGO_ALTAS_DIVIDE,
  DEFAULT_LOGO_SCALE,
  MAT_MAP_TYPES,
  MAX_PRINTS_COUNT,
  MAX_GRADIENT
} from "../../constants/constants";

const textureLoader = getTexloader();
const logoIcon = textureLoader.load("/printIcons/PrintIcons.png");
logoIcon.flipY = false;
logoIcon.generateMipmaps = false;
logoIcon.minFilter = THREE.LinearFilter;

const createMaterial = (
  environment,
  modelTextures,
  printInfo,
  knitPrintTex,
  modelUV,
  logosInfo,
  logoTiling,
  curPart,
  curMaterial,
  colorDesign,
  whiteMap
) => {
  const textureUV = curMaterial?.textureUV;
  const isRotateUV = curMaterial?.isRotateUV;
  const textureMaps = curMaterial?.selectedTextureLoaded;

  MAT_MAP_TYPES.forEach((mapItem) => {
    const mapType = mapItem.map_name_in_threejs;
    if (textureMaps?.[mapType]) {
      textureMaps[mapType].wrapS =
      textureMaps[mapType].wrapT =
        THREE.RepeatWrapping;
      if (mapType === "map") {
        textureMaps[mapType].colorSpace = THREE.SRGBColorSpace;
      } else {
        textureMaps[mapType].colorSpace = THREE.NoColorSpace;
      }
      let tiling = textureUV !== 0 ? modelUV / textureUV : 1;
      tiling = tiling !== 0 ? tiling : 1;

      textureMaps[mapType].repeat.set(tiling, tiling);
      textureMaps[mapType].rotation = isRotateUV ? Math.PI / 2 : 0;
    }
  })

  const colorInfo = new THREE.Vector4(0.0, 0.0, 1.0, 0.0);
  let color = new THREE.Color(0xffffff);
  const gradients = new Array(MAX_GRADIENT)
    .fill(null).map(() => new THREE.Vector4(0.0, 0.0, 0.0, 0.0));

  if (colorDesign?.color) {
    const result = parseGradientColor(colorDesign.color);
    colorInfo.x = result.type;
    if (result.type === 0) {
      color.set(result.color);
    } else {
      const gradientCount = result.colors.length > MAX_GRADIENT ?
        MAX_GRADIENT : result.colors.length;
      colorInfo.y = gradientCount;
      colorInfo.z = result.deg.x;
      colorInfo.w = result.deg.y;
      for (let i = 0; i < gradientCount; i++) {
        const tempColor = new THREE.Color(0xffffff);
        tempColor.set(result.colors[i]);
        gradients[i].set(
          tempColor.r,
          tempColor.g,
          tempColor.b,
          result.percents[i]
        );
      }
    }
  }

  const linearInfo = new THREE.Vector4().copy(curPart.linearInfo);

  const radialInfo = new THREE.Vector4().copy(curPart.radialInfo);

  if (colorDesign?.gradientPosition) {
    radialInfo.x = colorDesign.gradientPosition.x;
    radialInfo.y = colorDesign.gradientPosition.y;
  }

  let transmission = 0.0;
  let alphaTest = 0.0;

  const transparentType = checkMaterialTransparentType(curMaterial);

  if (transparentType === 0) {
    transmission = 0;
    alphaTest = 0.0;
  } else if (transparentType === 1) {
    transmission = 0;
    alphaTest = 0.5;
  } else {
    transmission = curMaterial?.transmission ?? 1.0;
    alphaTest = 0.0;
  }

  let specularColor = new THREE.Color(0xffffff);
  if (curMaterial?.specularColor) {
    specularColor.set(curMaterial.specularColor);
  }

  let attenuationColor = new THREE.Color(0xffffff);

  const material = new THREE.MeshPhysicalMaterial({
    precision: "highp",
    side: THREE.DoubleSide,
    emissiveIntensity: 0.0,
    envMapIntensity: environment?.envMap?.intensity ?? 1.0,
    color: color,
    aoMap: modelTextures?.ao ?? null,
    aoMapIntensity: curMaterial?.aoMapIntensity ?? 0.1,
    roughness: curMaterial?.roughness ?? 1.0,
    metalness: curMaterial?.metalness ?? 1.0,
    ior: curMaterial?.ior ?? 1.52,
    transparent: false,
    alphaTest: alphaTest,
    depthWrite: true,
    transmission: transmission,
    dispersion: curMaterial?.dispersion ?? 0.0,
    thickness: curMaterial?.thickness ?? 0.0,
    attenuationDistance: Infinity,
    attenuationColor: attenuationColor,
    specularIntensity: curMaterial?.specularIntensity ?? 0.0,
    specularColor: specularColor,
    sheen: 1.0,
    sheenRoughness: curMaterial?.sheenRoughness ?? 0.5,
    map: textureMaps?.map ? textureMaps?.map : whiteMap,
    normalMap: textureMaps?.normalMap ? textureMaps?.normalMap : whiteMap,
  });

  let newEnvMapRotX = 0.0;
  if (environment?.envMap?.rotation?.x) {
    newEnvMapRotX = environment.envMap.rotation.x * Math.PI / 180
  }

  let newEnvMapRotY = 0.0;
  if (environment?.envMap?.rotation?.y) {
    newEnvMapRotY = environment.envMap.rotation.y * Math.PI / 180
  }
  material.envMapRotation.set(newEnvMapRotX, newEnvMapRotY, 0);

  const printTex = printInfo?.texture;
  let isFullPrint = true;
  let fullPrintAltasCount = 0;
  let fullPrintDivide = 1;
  let fullPrintDivideP = 1.0;

  if (printTex) {
    if (printInfo.type === "pattern") {
      isFullPrint = false;
      printTex.colorSpace = THREE.SRGBColorSpace;
      printTex.wrapS = printTex.wrapT = THREE.RepeatWrapping;
      printTex.generateMipmaps = false;
      printTex.minFilter = THREE.LinearFilter;
      printTex.magFilter = THREE.LinearFilter;
      if (printInfo?.patternType === 1) {
        printTex.flipY = false;
      }
    } else if (printInfo.type === "full") {
      fullPrintDivide = printInfo.divide;
      fullPrintDivideP = Number((1 / fullPrintDivide).toFixed(2));
      fullPrintAltasCount = printInfo.altasCount;
    }
  }

  const printColors = new Array(MAX_PRINTS_COUNT)
    .fill(null).map(() => new THREE.Color(0x000000));
  let colorLength = 0;
  if (printInfo?.colors) {
    colorLength = printInfo.colors.length;
    for (let i = 0; i < colorLength; i++) {
      printColors[i].set(printInfo.colors[i]);
    }
  }

  let patternType = 0;
  if (printInfo?.patternType) {
    patternType = printInfo.patternType;
  }

  let patternScale = DEFAULT_LOGO_SCALE;
  if (printInfo?.scale) {
    patternScale = printInfo.scale;
  }

  let rotValue = caculateRot(0);
  let patternPrintPosRot = new THREE.Vector4(0.5, 0.5, 0.0, 0.0);
  if (printInfo?.pos) {
    patternPrintPosRot.x = printInfo.pos.x;
    patternPrintPosRot.y = printInfo.pos.y;
  }
  if (printInfo?.rotate) {
    rotValue = caculateRot(printInfo.rotate);
  }
  patternPrintPosRot.z = rotValue.x;
  patternPrintPosRot.w = rotValue.y;

  if (knitPrintTex) {
    knitPrintTex.colorSpace = THREE.NoColorSpace;
    knitPrintTex.wrapS = knitPrintTex.wrapT = THREE.RepeatWrapping;
    knitPrintTex.repeat.set(1, 1);
  }

  const customUniforms = {
    matInfo: { value:
      new THREE.Vector4(
        curMaterial?.sheen ?? 1.0,
        0.0,
        0.0,
        0.0
      )
    },

    colorInfo: { value: colorInfo },
    linearInfo: { value: linearInfo },
    radialInfo: { value: radialInfo },
    gradients: { value: gradients },

    envMapRoughnessAndSaturation: { value:
      new THREE.Vector4(
        environment?.envMap?.roughness ?? 1.0,
        environment?.envMap?.saturation ?? 1.0,
        0.0,
        0.0
      )
    },

    blinkState : { value: new THREE.Vector4() },

    printMap: { value: printTex || null },

    fullPrintInfo : { value: new THREE.Vector4(
        isFullPrint && printTex ? 1.0 : 0.0,
        fullPrintAltasCount,
        fullPrintDivide,
        fullPrintDivideP,
      )
    },

    patternPrintInfo: { value: new THREE.Vector4(
        curMaterial?.patternAllowed ?? 1.0,
        !isFullPrint && printTex ? 1.0 : 0.0,
        patternType,
        patternScale,
      )
    },
    patternPrintPosRot: { value: patternPrintPosRot },

    printColors: { value: printColors },

    knitMap: { value: knitPrintTex ?? null },
    useKnitPrint: { value : knitPrintTex ? 1.0 : 0.0 },

    useNormalAorm: { value: new THREE.Vector4(
        textureMaps?.normalMap ? 1.0 : 0.0,
        textureMaps?.aormMap ? 1.0 : 0.0,
        0.0,
        0.0
      )
    },

    aormMap: { value: textureMaps?.aormMap || null }, // set the aorm map for the body

    logoIcon: { value: logoIcon },

    logosInfo: { value: new THREE.Vector4(
        -1,
        logoTiling,
        logosInfo.logoCount,
        0,
      )
    },

    logoInfo: { value: logosInfo.logoInfo.map((item) => item.clone()) },
    logoOffset: { value: logosInfo.logoOffset.map((item) => item.clone()) },
    logoPosRot: { value: logosInfo.logoPosRot.map((item) => item.clone()) },
    logoSetColor: { value: logosInfo.logoSetColor.map((item) => item.clone()) },
    logoMat: { value: logosInfo.logoMat.map((item) => item.clone()) },
    logoMat2: { value: logosInfo.logoMat2.map((item) => item.clone()) },

    /* image */
    logoMap: { value: logosInfo.logoMap },
    /* materials */
    logoBasecolorMap: { value: logosInfo.logoBasecolorMap },
    logoNormalMap: { value: logosInfo.logoNormalMap },
    logoAormMap: { value: logosInfo.logoAormMap },
    logoHeightMap: { value: logosInfo.logoHeightMap },
    logoHeightNormalMap: { value: logosInfo.logoHeightNormalMap },

    stitchMap1: { value: modelTextures?.diffuse },
    normalMap1: { value: modelTextures?.normal },

    parallaxScale: { value: 0.1 },
    parallaxMinLayers: { value: 20.0 },
    parallaxMaxLayers: { value: 30.0 },
    heightThreshold: { value: 0.4 },

    subSurfaceMap: { value: null },
    subSurfaceColor: { value: new THREE.Color(0xffff00) },
    subSurfaceDistortion: { value: 0.1 },
    subSurfaceAmbient: { value: 0.1 },
    subSurfaceAttenuation: { value: 0.05 },
    subSurfacePower: { value: 4.0 },
    subSurfaceScale: { value: 10.0 },
  };

  Object.assign(material.defines, {
    USE_UV: true,
    GRADIENT_COUNT: MAX_GRADIENT,
    PRINTS_COUNT: MAX_PRINTS_COUNT,
    USE_OCLUSION_PARALLAX: true,
    USE_STITCH1: modelTextures?.diffuse ? true : false,
    USE_NORMAL1: modelTextures?.normal ? true : false,
    USE_MATNORMAL: textureMaps?.normalMap ? true : false,
    USE_MATAORM: textureMaps?.aormMap ? true : false,
    USE_FULLPRINT: isFullPrint && printTex ? true: false,
    FULLPRINTCOUNT: fullPrintAltasCount,
    USE_KNITPRINT: knitPrintTex ? true : false,
    ALLOW_PATTERNPRINT: curMaterial?.patternAllowed ?? true,
    USE_PATTERNPRINT: !isFullPrint && printTex ? true : false,
    ALLOW_LOGO: curMaterial?.logoAllowed ?? true,
    MAX_LOGO_COUNT: MAX_LOGO_ALTAS_COUNT,
    LOGO_COUNT: logosInfo.logoCount,
    LOGO_DIVIDE: MAX_LOGO_ALTAS_DIVIDE,
    LOGO_DIVIDE_P: Number((1.0 / MAX_LOGO_ALTAS_DIVIDE).toFixed(2)),
    LOGO_TYPES: LOGO_TYPES,
    USE_RADIAL_ICON: false,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, customUniforms);
    applyCustomPhysicalShader(shader);
    material.userData.shader = shader;
  };

  return material;
}

export default createMaterial;