import * as THREE from "three";
import {
  parallaxMapFragPars,
  customMap_fragment,
  customRoughnessmap_fragment,
  customMetalnessmap_fragment,
  customNormal_FragMaps,
  customEmissivemap_fragment,
  customLights_physical_pars_fragment,
  custom_aomap_fragment
} from './CustomShaderLib';

function replaceAll( string, find, replace ) {
  return string.split( find ).join( replace );
}

export function applyCustomPhysicalShader(shader) {
  shader.fragmentShader = /*glsl*/
  `
    /*
      bit0: sheenIntensity;
    */
    uniform vec4 matInfo;

    /*
      bit0: type; 0: origin; 1: linear-gradient; 2: radal-gradient;
      bit1: gradient count;
      bit2-3: gradient deg
    */
    uniform vec4 colorInfo;

    /*
      bit0-1: linear start
      bit2-3: linear ratio
    */
    uniform vec4 linearInfo;

    /*
      bit0-1: radial center
      bit2: radial radius ratio
      bit3: show radial or not;
    */
    uniform vec4 radialInfo;

    /*
      bit0-2: gradient color;
      bit3: gradient percent;
    */
    uniform vec4 gradients[GRADIENT_COUNT];

    /*
      bit0: roughness;
      bit1: saturation;
    */
    uniform vec4 envMapRoughnessAndSaturation;

    uniform sampler2D printMap;

    /*
      bit0: 0: base; 1: pattern print; 2-: full print;
    */
    uniform vec4 blinkState;

    /*
      bit0: use full print or not;
      bit1: full print altas count;
      bit2: full print divide;
      bit3: full print divide p;
    */
    uniform vec4 fullPrintInfo;
  
    /*
      bit0: pattern allowed or not;
      bit1: use pattern print or not;
      bit2: pattern print type: 0: inner type; 1: user upload
      bit3: pattern print scale;
    */
    uniform vec4 patternPrintInfo;

    /*
      bit0-1: pattern print position;
      bit2-3: pattern print rotation;
    */
    uniform vec4 patternPrintPosRot;

    uniform vec3 printColors[PRINTS_COUNT];

    uniform sampler2D knitMap;
    uniform float useKnitPrint;

    uniform vec4 useNormalAorm;
    uniform sampler2D aormMap;

    /*
      bit0: selected logo index;
      bit1: logo tiling size;
      bit2: logo count;
    */
    uniform vec4 logosInfo;

    /*
      bit0: logo side, 0: front; 1: back;
      bit1: texture index;
      bit2: logo scale;
    */
    uniform vec4 logoInfo[MAX_LOGO_COUNT];

    /*
      bit0-1: rotate ratio;
      bit2-3: rotate offset;
    */
    uniform vec4 logoOffset[MAX_LOGO_COUNT];

    /*
      bit0-1: logo position;
      bit2-3: logo rotate;
    */
    uniform vec4 logoPosRot[MAX_LOGO_COUNT];

    /*
      bit0: use image color;
      bit1: use material color;
      bit2: use material normal and aorm;
      bit3: use image height normal;
    */
    uniform vec4 logoMat[MAX_LOGO_COUNT];

    /*
      bit0: logo alpha, 0: base material alpha; 1: upload logo alpha;
      bit1: discard or not;
    */
    uniform vec4 logoMat2[MAX_LOGO_COUNT];

    /*
      bit0-2: logo color rgb;
      bit3: logo color set or not;
    */
    uniform vec4 logoSetColor[MAX_LOGO_COUNT];

    uniform sampler2D logoMap;
    uniform sampler2D logoBasecolorMap;
    uniform sampler2D logoNormalMap;
    uniform sampler2D logoAormMap;
    uniform sampler2D logoHeightMap;
    uniform sampler2D logoHeightNormalMap;

    uniform sampler2D logoIcon;

    uniform sampler2D stitchMap1;
    uniform sampler2D normalMap1;

    uniform float parallaxScale;
    uniform float parallaxMinLayers;
    uniform float parallaxMaxLayers;
    uniform float heightThreshold;     

    uniform sampler2D subSurfaceMap;
    uniform vec3 subSurfaceColor;
    uniform float subSurfaceDistortion;
    uniform float subSurfaceAmbient;
    uniform float subSurfaceAttenuation;
    uniform float subSurfacePower;
    uniform float subSurfaceScale;

    ${shader.fragmentShader}
  `
  .replace(
    `#include <map_pars_fragment>`,
    /*glsl*/
    `#include <map_pars_fragment>
    ${parallaxMapFragPars}`
  )

  .replace(
    `#include <envmap_physical_pars_fragment>`,
    /*glsl*/
    replaceAll(
      replaceAll(
        THREE.ShaderChunk[ 'envmap_physical_pars_fragment' ],
        'return PI * envMapColor.rgb * envMapIntensity;',
        'return PI * adjustColorSaturation(envMapColor.rgb, envMapRoughnessAndSaturation.y) * envMapIntensity;'
      ),
      'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',
      [
        'float cubeMapRoughness = roughness * ( 1.0 + envMapRoughnessAndSaturation.x );',
        'cubeMapRoughness = max( cubeMapRoughness, 0.0525 );',
        'cubeMapRoughness = min( cubeMapRoughness, 1.0 );',
        'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, cubeMapRoughness );',
        'envMapColor.rgb = adjustColorSaturation(envMapColor.rgb, envMapRoughnessAndSaturation.y);',
      ].join( '\n' )
    )
  )

  .replace(
    `#include <map_fragment>`,
    /*glsl*/
    `${customMap_fragment}`
  )

  .replace(
    `#include <lights_physical_pars_fragment>`,
    /*glsl*/
    replaceAll(
      replaceAll(
        THREE.ShaderChunk[ 'lights_physical_pars_fragment' ],
        'vec3 sheenSpecularIndirect = vec3(0.0 );',
        `vec3 sheenSpecularIndirect = vec3(0.0 );
        ${customLights_physical_pars_fragment}`
      ),
      'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );',
      [
        'reflectedLight.directDiffuse += irradiance * BRDF_OrenNayar( material.diffuseColor,',
        'geometryNormal, geometryViewDir, directLight.direction, material.roughness );',
      ].join( '\n' )
    ),
  )

  .replace(
    `#include <roughnessmap_fragment>`,
    /*glsl*/
    `${customRoughnessmap_fragment}`)

  .replace(
    `#include <metalnessmap_fragment>`,
    /*glsl*/
    `${customMetalnessmap_fragment}`
  )

  .replace(
    `#include <normal_fragment_maps>`,
    /*glsl*/
    `${customNormal_FragMaps}`
  )

  .replace(
    `#include <emissivemap_fragment>`,
    /*glsl*/
    `${customEmissivemap_fragment}`
  )

  .replace(
    `#include <lights_physical_fragment>`,
    replaceAll(
      THREE.ShaderChunk[ 'lights_physical_fragment' ],
      'material.sheenColor = sheenColor;',
      [
        'material.sheenColor = caculateSheenColor(diffuseColor.rgb);',
      ].join( '\n' )
    )
  )

  .replace(
    `#include <lights_fragment_begin>`,
    replaceAll(
      THREE.ShaderChunk[ 'lights_fragment_begin' ],
      'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
      [
        'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',
        '#if defined( SUBSURFACE ) && defined( USE_UV )',
        'RE_Direct_Scattering(directLight, vUv, geometryPosition, geometryNormal, geometryViewDir, material, reflectedLight);',
        '#endif',
      ].join( '\n' )
    )
  )

  .replace(
    `#include <aomap_fragment>`,
    /*glsl*/
    `${custom_aomap_fragment}`
  );
}
  