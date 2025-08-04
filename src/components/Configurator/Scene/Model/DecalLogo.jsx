import React, { useState, useMemo, useEffect, useRef } from "react";
import { Decal, Plane } from "@react-three/drei";
import { PivotControls } from "@react-three/drei";
import { useSelector } from "react-redux";
import * as THREE from "three";
import { useControls } from "leva";
import { applyCustomPhysicalShader } from '../CustomPhysicalShader';

export default function DecalLogo({ mesh, rotation }) {
  const selectedLogoImage = useSelector(
    (state) => state.customizer.selectedLogoImage
  );

  const selectedLogoPrint = useSelector(
    (state) => state.customizer.selectedLogoPrint
  );

  const generatedDisplacement = useSelector(
    (state) => state.customizer.generatedLogoTextures
  )

  const [pos, setXYZ] = useState(new THREE.Vector3(0, 5, 17));
  const [rot, setRot] = useState([
    0.03, -0.0, -0.02,
  ]);
  const [scl, setScl] = useState([25, 25, 10]);

  const loadTexture = (url, options = {}) => {
    if (!url) return null;
    const texture = new THREE.TextureLoader().load(url);

    Object.assign(texture, options);
    return texture;
  };



  const textures = useMemo(
    () => ({
      imageTexture: loadTexture(selectedLogoImage, { colorSpace: THREE.SRGBColorSpace }),
      normalMap: loadTexture(selectedLogoPrint?.normal, { colorSpace: THREE.NoColorSpace }),
      normalMap2: loadTexture(generatedDisplacement?.normal, { colorSpace: THREE.NoColorSpace }),
      clearcoatMap: loadTexture(selectedLogoPrint?.clearcoat, { colorSpace: THREE.NoColorSpace }),
      roughnessMap: loadTexture(selectedLogoPrint?.roughness, { colorSpace: THREE.NoColorSpace }),
      colorMap: loadTexture(selectedLogoPrint?.basecolor, {
        flipY: true,
        needsPMREMUpdate: true,
      }),
      metalnessMap: loadTexture(selectedLogoPrint?.metalness, { flipY: true }),
      aoMap: loadTexture(selectedLogoPrint?.ao, { flipY: true }),
      displacementMap: loadTexture(selectedLogoPrint?.displacement, {
        flipY: true,
      }),
      displacementMap2: loadTexture(generatedDisplacement?.displacement, {
        flipY: true,
      }),
    }),
    [selectedLogoImage, selectedLogoPrint]
  );

  // const { mode, parallaxScale, } = useControls({
  //   parallaxScale: { value: -1.0, min: -1.0, max: 1.00 },
  //   mode: {
  //     value: 'occlusion',
  //     options: {
  //       none: 'none',
  //       basic: 'basic',
  //       steep: 'steep',
  //       occlusion: 'occlusion',
  //       relief: 'relief'
  //     }
  //   }
  // })  

  //const material = useMemo(() => DecalMaterial(textures), [textures]);


  const decalMaterial = useMemo(() => {

    const texloader = new THREE.TextureLoader();
    // const colorTex = texloader.load("/Print/Cotton_DoubleKnit_basecolor.jpg");
    // colorTex.colorSpace = THREE.SRGBColorSpace;
    // const normalTex = texloader.load("/Print/Cotton_DoubleKnit_normal.png");
    // normalTex.colorSpace = THREE.NoColorSpace;
    // const roughTex = texloader.load("/Print/Cotton_DoubleKnit_roughness.png");
    // roughTex.colorSpace = THREE.NoColorSpace;
    // const metalTex = texloader.load("/Print/Cotton_DoubleKnit_metallic.png");
    // metalTex.coloSpace = THREE.NoColorSpace;
    // const aoTex = texloader.load("/Print/Cotton_DoubleKnit_ambientocclusion.png");
    // aoTex.colorSpace = THREE.NoColorSpace;

    const copyIcon = texloader.load("/Print/CopyIcon.png");
    const rotateIcon = texloader.load("/Print/RotateIcon.png");
    const scaleIcon = texloader.load("/Print/ScaleIcon.png");
    const deleteIcon = texloader.load("/Print/DeleteIcon.png");

    const material = new THREE.MeshPhysicalMaterial({
      defines: {
        USE_UV: true,

        USE_PRINT: true,
        //USE_NORMAL1: true,
        //USE_NORMAL2: true,
        //USE_NORMAL3: true,
        //SUBSURFACE: true,
        USE_OCLUSION_PARALLAX: true
      },
      transparent: false,
      map: null,
      normalMap: null,
      //normalScale: new THREE.Vector2(2.0, 2.0),
      //clearcoatMap: textures.clearcoatMap,

      roughnessMap: null,
      metalnessMap: null,
      aoMap: null,
      polygonOffset: true,
      polygonOffsetFactor: -1.0,
      toneMapped: false,
    });
    const customUniforms = {

      //prints
      printMap: { value: textures.imageTexture },
      printNormalMap: { value: textures.normalMap },
      printNormalHMap: { value: textures.normalMap2 },
      printRoughnessMap: { value: textures.roughnessMap, },
      printMetalnessMap: { value: textures.metalnessMap },
      printAoMap: { value: textures.aoMap },
      printClearcoatMap: { value: textures.clearcoatMap },

      pCopyIcon: { value: copyIcon },
      pRotateIcon: { value: rotateIcon },
      pScaleIcon: { value: scaleIcon },
      pDeleteIcon: { value: deleteIcon },

      printSelected: { value: true },
      printUvPos: { value: new THREE.Vector2(0.3, 0.35) },
      printUvScale: { value: 4.0 },
      printUvRot: { value: 0.0 },

      //parallax
      parallaxScale: { value: -0.08 },
      parallaxMinLayers: { value: 20.0 },
      parallaxMaxLayers: { value: 30.0 },
      plxMap: { value: textures.displacementMap2 },
      heightThreshold: { value: 0.4 },

      //additional normals
      normalMap1: { value: null },
      normalMap2: { value: null },
      normalMap3: { value: null },

      //subsurface scattering
      subSurfaceMap: { value: textures.aoMap },
      subSurfaceColor: { value: new THREE.Color(0xffff00) },
      subSurfaceDistortion: { value: 0.1 },
      subSurfaceAmbient: { value: 0.1 },
      subSurfaceAttenuation: { value: 0.05 },
      subSurfacePower: { value: 4.0 },
      subSurfaceScale: { value: 10.0 },
    };

    material.onBeforeCompile = (shader) => {

      Object.assign(shader.uniforms, customUniforms);

      applyCustomPhysicalShader(shader);
    };

    return material;
  }, [textures]);


  return (
    <>
      {selectedLogoImage && decalMaterial ? (
        <>

          <Decal rotation={rot} scale={scl} position={pos} >
            <primitive object={decalMaterial} attach="material" />

          </Decal>
          {/* <mesh position={[0, 2, 0]} material={bakedMaterial}>
            <sphereGeometry args={[1, 32, 32]} />
          </mesh> */}
        </>
      ) : null}
    </>
  );
}
