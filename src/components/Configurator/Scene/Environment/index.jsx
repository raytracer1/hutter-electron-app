import React, {
  useRef,
  useEffect,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import kelvinToRGB from "../../../../utills/configurator/kelvinToRGB";
import {
  SPOTLIGHT_X_ROT,
  SPOTLIGHT_Y_ROT
} from "../../../../constants/constants";

let pmremGenerator = null;

const EnvironmentHelper =  forwardRef(({
  dashboard,
  environmentRef,
  hdrTexRef,
  distanceInfo,
  materialPartsRef,
}, ref) => {
  const { gl, scene } = useThree();
  const keyLightRef = useRef(null);
  const fillLightRef = useRef(null);

  const spotX = Math.tan(Math.abs(SPOTLIGHT_Y_ROT)) * distanceInfo?.viewDistance;
  const spotY = Math.tan(Math.abs(SPOTLIGHT_X_ROT)) * distanceInfo?.viewDistance;
  const spotZ = distanceInfo?.viewDistance;
  const d2 = spotX * spotX + spotY * spotY + spotZ * spotZ;

  const setHdr = useCallback((gl, scene, dashboard, hdr, parts) => {
    if (!pmremGenerator) {
      pmremGenerator = new THREE.PMREMGenerator(gl);
      pmremGenerator.compileEquirectangularShader();
    }

    let envMap = null;
    if (hdr) {
      envMap = pmremGenerator.fromEquirectangular(hdr).texture;
    }

    if (scene.environment) {
      scene.environment.dispose?.();
    }
    scene.environment = envMap;
    if (!dashboard) {
      pmremGenerator.dispose();
      pmremGenerator = null;
    }

    parts?.forEach((part) => {
      const node = part?.node;
      const material = node?.material;

      if (!material) {
        return;
      }

      if (material.envMap) {
        material.envMap.dispose();
      }
      material.envMap = envMap;
      material.needsUpdate = true;
    })
  }, []);

  useEffect(() => {
    const hdr = hdrTexRef.current;
    const parts = materialPartsRef.current;

    setHdr(gl, scene, dashboard, hdr, parts);

    return () => {
      if (pmremGenerator) {
        pmremGenerator.dispose();
        pmremGenerator = null;
      }
    };
  }, [gl, scene, dashboard, hdrTexRef, materialPartsRef, setHdr]);

  let keyLightColor = new THREE.Color(0xffffff);
  if (environmentRef.current?.keyLight?.kelvin) {
    keyLightColor = kelvinToRGB(environmentRef.current?.keyLight.kelvin);
  }

  return (
    <>
    <spotLight 
      ref={keyLightRef}
      color={keyLightColor}
      position={[spotX, spotY, spotZ]}
      rotation={[SPOTLIGHT_X_ROT, SPOTLIGHT_Y_ROT, 0]}
      intensity={(environmentRef.current?.keyLight.intensity ?? 0) * d2}
      penumbra={0.5}
    />
    <hemisphereLight
      ref={fillLightRef}
      skyColor={0xffffff}
      groundColor={0xffffff}
      intensity={environmentRef.current?.fillLight.intensity ?? 0}
    />
    </>
  );
});

const Environment = React.memo(EnvironmentHelper);

export default Environment;