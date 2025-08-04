import { CAPTURE_RES } from "../../constants/constants";

const getCaptures = (
  posesCount, selectedPose,
  animations, hasExtraAnimation, selectedAnimate, mixer,
  captureSettings, viewDistance,
  gl, sceneData, dpr, render,
) => {
  const screenshots = [];

  if (!gl || !sceneData || !render) {
    return screenshots;
  }

  let clip = null;
  let action = null;

  let glCtx = gl.getContext();

  sceneData.traverse((child) => {
    if (child.isMesh) {
      const uniforms = child?.material?.userData?.shader?.uniforms;
      if (uniforms && uniforms?.logosInfo) {
        uniforms.logosInfo.value.x = -1;
      }
    }
  });

  const width = gl.domElement.width;
  const height = gl.domElement.height;
  let tempWidth = 0;
  let tempHeight = 0;
  let x = 0;
  let y = 0;

  if (width > height) {
    tempHeight = CAPTURE_RES;
    tempWidth = Math.floor(width * CAPTURE_RES / height);
    x = Math.floor((tempWidth - CAPTURE_RES) / 2);
  } else {
    tempWidth = CAPTURE_RES;
    tempHeight = Math.floor(height * CAPTURE_RES / width);
    y = Math.floor((tempHeight - CAPTURE_RES) / 2);
  }

  let pixels = new Uint8Array(CAPTURE_RES * CAPTURE_RES * 4);
  gl.setSize(Math.floor(tempWidth / dpr), Math.floor(tempHeight / dpr), false);

  let cropCanvas = document.createElement('canvas');
  cropCanvas.width = CAPTURE_RES;
  cropCanvas.height = CAPTURE_RES;
  let cropCtx = cropCanvas.getContext('2d');

  let newCaptureSettings = [...captureSettings];
  if (newCaptureSettings.length <= 0) {
    newCaptureSettings = [
      /* front */
      {
        position: {
          x: 0.0, y: 0.0, z: -viewDistance
        },
        rotation: {
          x: 0.0, y: 0.0, z: 0.0,
        }
      },
      /* top */
      {
        position: {
          x: 0.0, y: 0.0, z: -viewDistance
        },
        rotation: {
          x: Math.PI / 2, y: 0.0, z: 0.0,
        }
      },
      /* right */
      {
        position: {
          x: 0.0, y: 0.0, z: -viewDistance
        },
        rotation: {
          x: 0.0, y: -Math.PI / 2, z: 0.0,
        }
      },
      /* left */
      {
        position: {
          x: 0.0, y: 0.0, z: -viewDistance
        },
        rotation: {
          x: 0.0, y: Math.PI / 2, z: 0.0,
        }
      }
    ];
  }

  let showAnimate = false;

  for (let captureSetting of newCaptureSettings) {
    if (posesCount > 1 && Number.isInteger(captureSetting?.pose)) {
      const pose = captureSetting.pose;
      const length = sceneData.children.length;
      for (let i = 0; i < length; i++) {
        const name = sceneData.children[i].name.slice(5);
        const index = parseInt(name) - 1;

        if (Number.isInteger(index)) {
          sceneData.children[i].visible = index === pose ? true : false
        }
      }
    } else if (animations.length > 0 && mixer && captureSetting?.animate) {
      if (hasExtraAnimation) {
        sceneData.children.forEach((child) => {
          if (child.name === "static") {
            showAnimate = !child.visible;
            child.visible = false;
          } else if (child.name === "animate") {
            child.visible = true;
          }
        });
      }
      clip = animations?.[captureSetting.animate.index];
      action = null;
      action = mixer.clipAction(clip);
      if (action) {
        action.play();
        action.time = captureSetting.animate.time;
        mixer.update(0);
      }
    }

    sceneData.position.x = captureSetting.position.x;
    sceneData.position.y = captureSetting.position.y;
    sceneData.position.z = captureSetting.position.z;
    sceneData.rotation.x = captureSetting.rotation.x;
    sceneData.rotation.y = captureSetting.rotation.y;
    sceneData.rotation.z = captureSetting.rotation.z;

    render();

    glCtx.readPixels(
      x, y, CAPTURE_RES, CAPTURE_RES,
      glCtx.RGBA, glCtx.UNSIGNED_BYTE, pixels
    );

    let flippedPixels = new Uint8Array(CAPTURE_RES * CAPTURE_RES * 4);
    for (let y = 0; y < CAPTURE_RES; y++) {
      for (let x = 0; x < CAPTURE_RES; x++) {
        const srcIndex = (y * CAPTURE_RES + x) * 4;
        const destIndex = ((CAPTURE_RES - 1 - y) * CAPTURE_RES + x) * 4;
        const alpha = pixels[srcIndex + 3];
        flippedPixels[destIndex] = Math.min(255, (pixels[srcIndex] * 255) / alpha);
        flippedPixels[destIndex + 1] = Math.min(255, (pixels[srcIndex + 1] * 255) / alpha);
        flippedPixels[destIndex + 2] = Math.min(255, (pixels[srcIndex + 2] * 255) / alpha);
        flippedPixels[destIndex + 3] = pixels[srcIndex + 3];
      }
    }

    let imageData = new ImageData(new Uint8ClampedArray(flippedPixels),
      CAPTURE_RES, CAPTURE_RES);

    cropCtx.clearRect(0, 0, cropCanvas.width, cropCanvas.height);
    cropCtx.putImageData(imageData, 0, 0);
    flippedPixels = null;
    imageData = null;

    let screenshot = cropCanvas.toDataURL('image/png', 1.0);
    screenshots.push(screenshot);
  }

  cropCtx = null;
  cropCanvas = null;
  pixels = null;

  glCtx = null;
  gl.setSize(Math.floor(width / dpr), Math.floor(height / dpr), false);

  if (posesCount > 1 && Number.isInteger(selectedPose)) {
    const pose = selectedPose;
    const length = sceneData.children.length;
    for (let i = 0; i < length; i++) {
      const name = sceneData.children[i].name.slice(5);
      const index = parseInt(name) - 1;

      if (Number.isInteger(index)) {
        sceneData.children[i].visible = index === pose ? true : false
      }
    }
  } else if (animations.length > 0 && mixer && selectedAnimate) {
    if (hasExtraAnimation) {
      sceneData.children.forEach((child) => {
        if (child.name === "static") {
          child.visible = !showAnimate;
        } else if (child.name === "animate") {
          child.visible = showAnimate;
        }
      });
    }
    clip = animations?.[selectedAnimate.index];
    action = null;
    action = mixer.clipAction(clip);
    if (action) {
      action.play();
      action.time = selectedAnimate.time;
      mixer.update(0);
    }
  }

  render();

  return screenshots;
}

export default getCaptures;