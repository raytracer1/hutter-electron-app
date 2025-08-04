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
  distanceInfo,
  animationSceneData,
  animations,
  mixerRef,
  materialPartsRef,
  viewSettingsRef,
}, ref) => {
  const [animationLoaded, setAnimationLoaded] = useState(false);
  const [selectedAnimate, setSelectedAnimate] = useState({
    index: 0, time: 0
  });
  const selectedAnimateRef = useRef({
    index: 0, time: 0,
  });

  const sceneRef = useRef(null);

  useImperativeHandle(ref, () => ({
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
        posesCount, 0,
        animations, hasExtraAnimation, selectedAnimate, mixerRef.current,
        captureSettings
      );
    },
  }));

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
            viewSettingsRef={viewSettingsRef}
          />
        </div>
      )}
    </div>
  );
})

const MemoizedConfigurator = React.memo(Configurator);

export default MemoizedConfigurator;