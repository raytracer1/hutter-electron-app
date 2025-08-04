import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  useCallback
} from "react";
import MemoizedScene from "./Scene";
import suspenseIconUrl from '../../assets/icons/suspense.svg';

let action = null;

const Configurator = forwardRef(({
  dashboard,
  /* hdr setting */
  environmentRef,
  hdrTextureRef,
  /* glb data */
  isLoading,
  sceneData,
  posesCount,
  selectedPosePro,
  setSelectedPosePro,
  distanceInfo,
  animationSceneData,
  animations,
  mixerRef,
  materialPartsRef,
  zoomSettingRef,
  selectedPartPro,
  viewSettingsRef,
}, ref) => {
  console.log("isLoading", isLoading);
  const [selectedPose, setSelectedPose] = useState(selectedPosePro || 0);
  const [animationLoaded, setAnimationLoaded] = useState(false);
  const [selectedAnimate, setSelectedAnimate] = useState({
    index: 0, time: 0
  });
  const selectedAnimateRef = useRef({
    index: 0, time: 0,
  });
  const [selectedPart, setSelectedPart] = useState(selectedPartPro || 0);

  const sceneRef = useRef(null);

  const handlePoseChange = useCallback((value) => {
    if (!sceneRef.current) {
      return;
    }

    if (posesCount <= 1) {
      return;
    }

    if (value === selectedPose) {
      return;
    }
  
    const sceneData = sceneRef.current.getSceneData();
    const length = sceneData.children.length;
    for (let i = 0; i < length; i++) {
      const name = sceneData.children[i].name.slice(5);
      const index = parseInt(name) - 1;

      if (Number.isInteger(index)) {
        sceneData.children[i].visible = index === value ? true : false
      }
    }

    if (setSelectedPosePro) {
      setSelectedPosePro(value);
    }

    setSelectedPose(value);

    const reRender = sceneRef.current.getReRender();
    if (reRender) {
      reRender();
    }
  }, [sceneRef, posesCount, selectedPose, setSelectedPosePro]);

  const handleAnimateChange = useCallback((animate) => {
    if (!sceneRef.current) {
      return;
    }

    if (!mixerRef.current) {
      return;
    }

    if (animations.length <= 0) {
      return;
    }

    if (animate.index === selectedAnimateRef.current.index &&
        animate.time === selectedAnimateRef.current.time) {
      return;
    }

    const clip = animations?.[animate.index];

    if (!clip) {
      return;
    }

    if (animate.index !== selectedAnimateRef.current.index) {
      action = null;
    }

    if (action === null) {
      action = mixerRef.current.clipAction(clip);
      action.play();

      action.time = 0;
      mixerRef.current.update(0);
    }

    action.time = animate.time;
    mixerRef.current.update(0);

    selectedAnimateRef.current = {...animate};
    setSelectedAnimate({...animate});

    const reRender = sceneRef.current.getReRender();
    if (reRender) {
      reRender();
    }
  }, [sceneRef, animations, mixerRef, selectedAnimateRef]);

  useImperativeHandle(ref, () => ({
    getObjectPos: () => {
      if (sceneRef.current) {
        const getObjectPos = sceneRef.current.getObjectPos();
        const posAndRot = getObjectPos();
        if (posesCount > 1) {
          return {
            ...posAndRot,
            pose: selectedPose,
          };
        } else if (animations.length > 0) {
          let isAnimate = true;
          if (animationSceneData) {
            const sceneData = sceneRef.current.getSceneData();
            for (const child of sceneData?.children) {
              if (child.visible && child.name === "static") {
                isAnimate = false;
                break;
              }
            };
          }

          if (isAnimate) {
            return {
              ...posAndRot,
              animate: { ...selectedAnimateRef.current },
            };
          } else {
            return posAndRot;
          }
        } else {
          return posAndRot;
        }
      } else {
        return null;
      }
    },
    gotoObjectPos: (posAndRot) => {
      if (sceneRef.current && posAndRot) {
        const gotoObjectPos = sceneRef.current.gotoObjectPos();
        if (posesCount > 1 && Number.isInteger(posAndRot?.pose)) {
          handlePoseChange(posAndRot.pose);
        } else if (animations.length > 0 && posAndRot?.animate) {
          handleAnimateChange(posAndRot.animate);
        }
        gotoObjectPos(posAndRot);
      }
    },
    getCaptures: (captureSettings) => {
      if (!sceneRef.current) {
        return [];
      }

      if (!animationLoaded && animationSceneData && animations.length > 0) {
        const addSceneData = sceneRef.current.getAddSceneData();
        addSceneData(animationSceneData);
        setAnimationLoaded(true);
      }

      const getCaptures = sceneRef.current.getCaptures();
      const hasExtraAnimation = animationSceneData ? true : false;
      return getCaptures(
        posesCount, selectedPose,
        animations, hasExtraAnimation, selectedAnimate, mixerRef.current,
        captureSettings
      );
    },
    sceneReRender: () => {
      if (sceneRef.current) {
        const reRender = sceneRef.current.getReRender();
        if (reRender) {
          reRender();
        }
      }
    },
    sceneSetHdr: (hdr) => {
      if (sceneRef.current) {
        const setHdr = sceneRef.current.getSetHdr();
        if (setHdr) {
          setHdr(hdr);
        }
      }
    },
    sceneSetEnvPara: (type, type1, type2, value) => {
      if (sceneRef.current) {
        const setEnvPara = sceneRef.current.getSetEnvPara();
        if (setEnvPara) {
          setEnvPara(type, type1, type2, value);
        }
      }
    },
  }));


  useEffect(() => {
    if (selectedPosePro !== undefined && selectedPose !== selectedPosePro) {
      setSelectedPose(selectedPosePro);
    };
  }, [selectedPosePro, selectedPose]);

  useEffect(() => {
    if (selectedPartPro !== undefined && selectedPart !== selectedPartPro) {
      setSelectedPart(selectedPartPro);
    };
  }, [selectedPartPro, selectedPart]);

  useEffect(() => {
    if (!isLoading) {
      action = null;
      selectedAnimateRef.current = { index: 0, time: 0 };
      setSelectedAnimate({ index: 0, time: 0 });
      setAnimationLoaded(false);
    }
  }, [isLoading]);

  return (
    <div className="flex flex-col w-full h-full relative">
      {(isLoading || !sceneData) && (
        <div
          className="flex flex-1 items-center justify-center w-full h-full bg-[#F6F6F6]"
        >
          {isLoading && (
            <img src={suspenseIconUrl} className="w-5 h-5 animate-spin text-black" alt="loading" />
          )}
        </div>
      )}
      {((dashboard && !isLoading) || (!dashboard)) && (
        <div
          className={`items-center justify-center w-[100%] bg-[#F6F6F6]
            ${dashboard ? "h-[calc(100%-212px)]" : "flex-1 min-h-[calc(100%-232px)]"}
            ${!isLoading && sceneData ? "flex" : "hidden"}`}
        >
          <MemoizedScene
            ref={sceneRef}
            dashboard={dashboard}
            environmentRef={environmentRef}
            hdrTextureRef={hdrTextureRef}
            sceneData={sceneData}
            distanceInfo={distanceInfo}
            materialPartsRef={materialPartsRef}
            zoomSettingRef={zoomSettingRef}
            viewSettingsRef={viewSettingsRef}
          />
        </div>
      )}
    </div>
  );
})

const MemoizedConfigurator = React.memo(Configurator);

export default MemoizedConfigurator;