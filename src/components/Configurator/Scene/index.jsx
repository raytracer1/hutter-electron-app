import React, {
  useRef,
  forwardRef,
  useImperativeHandle,
  useCallback,
  useEffect
} from "react";
import { Canvas, invalidate } from "@react-three/fiber";
import * as THREE from "three";
import {
  EffectComposer,
  ToneMappingEffect,
  RenderPass,
  EffectPass,
  ToneMappingMode
} from 'postprocessing';
import Model from "./Model";
import Environment from "./Environment";
import destroyScene from "../../../utills/configurator/destroyScene";
import getCaptures from "../../../utills/configurator/getCaptures";
import autoCenter from "../../../utills/configurator/autoCenter";
import getBestType from "../../../utills/configurator/getBestType";
import checkIsMobile from "../../../utills/checkIsMoblile.jsx";
import { CAMERA_FOV } from "../../../constants/constants";

const Scene = forwardRef(({
  dashboard,
  environmentRef,
  hdrTextureRef,
  sceneData,
  distanceInfo,
  materialPartsRef,
  viewSettingsRef,
}, ref) => {
  const glRef = useRef(null);
  const cameraRef = useRef(null);
  const sceneRef = useRef(null);

  const canvasRef = useRef(null);
  const envRef = useRef(null);
  const hueEffectRef = useRef(null);
  const composerRef = useRef(null);

  const isMobile = checkIsMobile();
  const bestType = isMobile ? THREE.UnsignedByteType : getBestType();
  const dpr = isMobile ? Math.min(window.devicePixelRatio, 1) : window.devicePixelRatio;

  const reRender = useCallback(() => {
    invalidate();
  }, []);

  const getCapturesHelper = (
    posesCount, selectedPose,
    animations, hasExtraAnimation, selectedAnimate, mixer,
    captureSettings
  ) => {
    if (!sceneRef.current) {
      return;
    }

    const sceneData = sceneRef.current.children[0];
    if (!sceneData) {
      return [];
    }

    const render = () => {
      if (composerRef.current) {
        composerRef.current.render()
      } else {
        glRef.current.render(
          sceneRef.current,
          cameraRef.current
        );
      }
    }

    return getCaptures(
      posesCount, selectedPose,
      animations, hasExtraAnimation, selectedAnimate, mixer,
      captureSettings, distanceInfo?.viewDistance,
      glRef.current, sceneData, dpr, render,
    );
  }

  const addSceneData = (toAddSceneData) => {
    if (!sceneRef.current) {
      return;
    }

    toAddSceneData.visible = false;

    sceneRef.current.children[0].add(toAddSceneData);
  }

  useImperativeHandle(ref, () => ({
    getCaptures: () => {
      return getCapturesHelper; 
    },
    getAddSceneData: () => {
      return addSceneData;
    },
  }));

  const prepareCamera = (camera, viewDistance) => {
    camera.lookAt(0, 0, -viewDistance);
    camera.fov = CAMERA_FOV;
    camera.near = viewDistance / 10;
    camera.far = camera.near * 200;
    camera.position.set(0, 0, 0);
    camera.updateProjectionMatrix();
  }

  const postProcess = (gl, camera, scene) => {
    gl.outputColorSpace = THREE.SRGBColorSpace;

    const composer = new EffectComposer(
      gl,
      { frameBufferType: bestType }
    );
    composer.addPass(new RenderPass(scene, camera));

    // const toneMappingEffect = new ToneMappingEffect({
    //   mode: ToneMappingMode.ACES_FILMIC,
    // });

    // const effectPass = new EffectPass(
    //   camera,
    //   toneMappingEffect,
    // );
    // effectPass.renderToScreen = true;
    // composer.addPass(effectPass);

    composerRef.current = composer;
  }

  useEffect(() => {
    return () => {
      cameraRef.current = null;

      if (sceneRef.current) {
        destroyScene(sceneRef.current);
      }

      if (composerRef.current) {
        composerRef.current.dispose();
      }

      if (glRef.current) {
        glRef.current.dispose();
      }
    };
  }, [glRef, sceneRef, cameraRef]);

  return (
    <Canvas
      ref={canvasRef}
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#F6F6F6"
      }}
      dpr={dpr}
      gl={{
        type: bestType,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: environmentRef.current?.exposure ?? 1.1,
        logarithmicDepthBuffer: true,
        precision: "highp",
        //preserveDrawingBuffer: true,
        powerPreference: "high-performance",
        antialias: true,
        shadowMap: { enabled: true, type: THREE.PCFSoftShadowMap },
        physicallyCorrectLights: true,
      }}
      onCreated={({ gl, camera, scene }) => {
        prepareCamera(camera, distanceInfo?.viewDistance ?? 0);
        cameraRef.current = camera;

        if (!isMobile) {
          postProcess(gl, camera, scene);
        }

        glRef.current = gl;
        sceneRef.current = scene;

        /* auto center */
        autoCenter(sceneData, distanceInfo.viewDistance,
          viewSettingsRef.current?.[0], reRender);
      }}
      frameloop="demand"
    >
      <Model
        sceneData={sceneData}
        composerRef={composerRef}
      />
      <Environment
        ref={envRef}
        dashboard={dashboard}
        environmentRef={environmentRef}
        hdrTexRef={hdrTextureRef}
        distanceInfo={distanceInfo}
        materialPartsRef={materialPartsRef}
      />
    </Canvas>
  );
})

const MemoizedScene = React.memo(Scene);

export default MemoizedScene;