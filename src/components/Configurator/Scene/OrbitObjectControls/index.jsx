import {
  useRef,
  useEffect,
  forwardRef,
  useImperativeHandle,
  useCallback
} from "react";
import checkIsMobile from "../../../../utills/checkIsMoblile";

const OrbitObjectControls = forwardRef(({
  dashboard,
  zoomSettingRef,
  distanceInfo,
  canvasRef,
  sceneRef,
  reRender
}, ref) => {
  const enabled = useRef(true);
  const operateCount = useRef(0);
  const isLeftClick = useRef(false);
  const isRightClick = useRef(false);
  const prevMouse = useRef({ x: 0, y: 0 });
  const prevDistance = useRef(0);

  useImperativeHandle(ref, () => ({
    setOrbit: (value) => {
      enabled.current = value;
    },
    getOrbitCount: () => {
      return operateCount.current;
    }
  }));

  const handlePointerDown = useCallback((event) => {
    if (!enabled.current) {
      return;
    }
    event.preventDefault();

    if (event.button === 2) {
      isRightClick.current = true;
    } else {
      isLeftClick.current = true;
    }
    prevMouse.current = { x: event.clientX, y: event.clientY };
  }, [enabled, isLeftClick, isRightClick, prevMouse]);

  const handlePointerMove = useCallback((event) =>
    {
      if (!enabled.current || !sceneRef.current) {
        return;
      }
      event.preventDefault();

      if (!isLeftClick.current && !isRightClick.current) {
        return;
      }

      const minDistance = distanceInfo.minDistance;
      const meshGroup = sceneRef.current.children[0];

      const deltaX = event.clientX - prevMouse.current.x;
      const deltaY = event.clientY - prevMouse.current.y;

      if (isRightClick.current === true) {
        const xMove = deltaX * 2 * minDistance / window.innerWidth;
        const yMove = deltaY * 2 * minDistance / window.innerHeight;

        meshGroup.position.x += xMove;
        meshGroup.position.y -= yMove;
      } else {
        const xRotation = (deltaY * 1.5 / window.innerHeight) * Math.PI;
        const yRotation = (deltaX * 1.5 / window.innerWidth) * Math.PI;

        meshGroup.rotation.x += xRotation;
        meshGroup.rotation.y += yRotation;
      }

      operateCount.current += 1;

      meshGroup.updateWorldMatrix();

      prevMouse.current = { x: event.clientX, y: event.clientY };

      if (reRender) {
        reRender();
      }
    },
    [
      sceneRef,
      distanceInfo,
      reRender,
      enabled,
      operateCount,
      isLeftClick,
      isRightClick,
      prevMouse,
    ]
  );

  const handlePointerUp = useCallback(() => {
    isLeftClick.current = false
    isRightClick.current = false;
  }, [isLeftClick, isRightClick]);

  const handleWheel = useCallback((event) =>
    {
      if (!enabled.current || !sceneRef.current) {
        return;
      }
      event.preventDefault();

      const minDistance = distanceInfo.minDistance;
      const maxDistance = distanceInfo.maxDistance;
      const meshGroup = sceneRef.current.children[0];

      meshGroup.position.z -= event.deltaY * minDistance / 1000;

      let curMinDistance = null;
      if (dashboard) {
        curMinDistance = zoomSettingRef.current.near;
      } else {
        curMinDistance = zoomSettingRef.current.near ?? minDistance;
      }
      if (curMinDistance) {
        if (meshGroup.position.z > -curMinDistance) {
          meshGroup.position.z = -curMinDistance;
        }
      }

      let curMaxDistance = null;
      if (dashboard) {
        curMaxDistance = zoomSettingRef.current.far;
      } else {
        curMaxDistance = zoomSettingRef.current.far ?? maxDistance;
      }

      if (curMaxDistance) {
        if (meshGroup.position.z < -curMaxDistance) {
          meshGroup.position.z = -curMaxDistance;
        }
      }

      operateCount.current += 1;

      if (reRender) {
        reRender();
      }
    },
    [
      dashboard,
      zoomSettingRef,
      sceneRef,
      distanceInfo,
      reRender,
      enabled,
      operateCount
    ]
  );

  const handleContextMenu = useCallback((event) => {
    event.preventDefault();
  }, []);

  const handleTouchStart = useCallback((event) => {
    if (!enabled.current) {
      return;
    }
    event.preventDefault();

    if (event.touches.length === 1) {
      const touch = event.touches[0];
      prevMouse.current = {
        x: touch.clientX,
        y: touch.clientY
      };
    } else if (event.touches.length === 2) {
      const touch1 = event.touches[0];
      const touch2 = event.touches[1];

      prevDistance.current = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
    }
  }, [enabled, prevMouse, prevDistance]);

  const handleTouchMove = useCallback((event) =>
    {
      if (!enabled.current || !sceneRef.current) {
        return;
      }
      event.preventDefault();

      const minDistance = distanceInfo.minDistance;
      const maxDistance = distanceInfo.maxDistance;
      const meshGroup = sceneRef.current.children[0];

      if (event.touches.length === 1) {
        const touch = event.touches[0];
        const deltaX = touch.clientX - prevMouse.current.x;
        const deltaY = touch.clientY - prevMouse.current.y;
        const xRotation = (deltaY / window.innerHeight) * Math.PI;
        const yRotation = (deltaX / window.innerWidth) * Math.PI;

        meshGroup.rotation.x += xRotation;
        meshGroup.rotation.y += yRotation;
        prevMouse.current = {
          x: touch.clientX,
          y: touch.clientY
        };
      } else if (event.touches.length === 2) {
        const touch1 = event.touches[0];
        const touch2 = event.touches[1];

        const distance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        );

        const delta = distance - prevDistance.current;

        meshGroup.position.z += delta * minDistance / 1000;

        let curMinDistance = null;
        if (dashboard) {
          curMinDistance = zoomSettingRef.current.near;
        } else {
          curMinDistance = zoomSettingRef.current.near ?? minDistance;
        }
        if (curMinDistance) {
          if (meshGroup.position.z > -curMinDistance) {
            meshGroup.position.z = -curMinDistance;
          }
        }

        let curMaxDistance = null;
        if (dashboard) {
          curMaxDistance = zoomSettingRef.current.far;
        } else {
          curMaxDistance = zoomSettingRef.current.far ?? maxDistance;
        }

        if (curMaxDistance) {
          if (meshGroup.position.z < -curMaxDistance) {
            meshGroup.position.z = -curMaxDistance;
          }
        }
      }

      operateCount.current += 1;

      meshGroup.updateWorldMatrix();

      if (reRender) {
        reRender();
      }
    },
    [
      dashboard,
      sceneRef,
      zoomSettingRef,
      distanceInfo,
      reRender,
      enabled,
      operateCount,
      prevMouse,
      prevDistance,
    ]
  );

  useEffect(() =>
    {
      const isMobile = checkIsMobile();
      let canvas = canvasRef.current;

      if (canvas) {
        if (!isMobile) {
          canvas.addEventListener('pointerdown', handlePointerDown);
          canvas.addEventListener('pointermove', handlePointerMove);
          canvas.addEventListener('pointerup', handlePointerUp);
          canvas.addEventListener('wheel', handleWheel, { passive: false });
          canvas.addEventListener('contextmenu', handleContextMenu);
        } else {
          canvas.addEventListener('touchstart', handleTouchStart, { passive: false });
          canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
        }
      }

      return () => {
        if (canvas) {
          if (!isMobile) {
            canvas.removeEventListener('pointerdown', handlePointerDown);
            canvas.removeEventListener('pointermove', handlePointerMove);
            canvas.removeEventListener('pointerup', handlePointerUp);
            canvas.removeEventListener('wheel', handleWheel);
            canvas.removeEventListener('contextmenu', handleContextMenu);
          } else {
            canvas.removeEventListener('touchstart', handleTouchStart);
            canvas.removeEventListener('touchmove', handleTouchMove);
          }

          canvas = null;
        }
      }
    },
    [
      canvasRef,
      handlePointerDown,
      handlePointerMove,
      handlePointerUp,
      handleWheel,
      handleContextMenu,
      handleTouchStart,
      handleTouchMove,
    ]
  );

  return null;
});

export default OrbitObjectControls;