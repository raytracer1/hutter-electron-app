import * as THREE from "three";
import axios from "axios";
import getMapping from "../../utills/configurator/getMapping";
import { SERVER_URL } from "../../constants/constants";

const loadAnimation = async (
  baseModelUrl,
  loader,
  sceneDataRef,
  animationSceneDataRef,
  animationMappingsRef,
  mixerRef,
  setAnimations,
) => {
  if (!baseModelUrl || !loader || !sceneDataRef.current || !setAnimations) {
    return;
  }

  const urlObj = new URL(baseModelUrl);
  const path = urlObj.pathname.slice(1);
  const tempName = path.split("/");
  const modelName = tempName[tempName.length - 1]?.split(".")?.[0];

  try {
    const { data: responseData } = await axios.get(
      `${SERVER_URL}/api/v1/assets/models/uvMapping/${modelName}`
    );
    animationMappingsRef.current = responseData.mapping ?? [];
  } catch (error) {
    /* no operation */
  }

  const animationUrl = baseModelUrl.slice(0, -4) + "_Animation.glb";

  loader.load(
    animationUrl,
    (node) => {
      if (!(node?.animations?.length > 0)) {
        return;
      }

      node.scene.name = "animate";
      const box = new THREE.Box3().setFromObject(node.scene); 
      const center = new THREE.Vector3();
      box.getCenter(center);
      node.scene.position.sub(center);

      const staticScene = sceneDataRef.current.children.find(
        (child) => child.name === "static"
      );

      if (!staticScene) {
        return;
      }

      node.scene.children.forEach((child) => {
        let curMapping = getMapping(animationMappingsRef.current, child.name)
        const staticChild = staticScene.children.find(
          (sChild) => sChild.name === curMapping
        );

        if (staticChild?.material) {
          child.material?.dispose?.();
          child.material = staticChild.material;
        }
      });

      animationSceneDataRef.current = node.scene;

      mixerRef.current = new THREE.AnimationMixer(node.scene);
      setAnimations(node.animations);
    },
    null,
    () => {
      console.log("load animation fail");
    }
  );
};

export default loadAnimation;