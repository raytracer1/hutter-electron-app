import { useThree, useFrame } from "@react-three/fiber";

const Model = ({
  sceneData,
  composerRef,
}) => {
  const { gl, scene, camera } = useThree()

  useFrame(() => {
    if (composerRef.current) {
      return;
    }
    gl.render(scene, camera);
  }, 0);

  useFrame(() => {
    if (composerRef.current) {
      composerRef.current?.render();
    }
  }, 1);

  return (
    <primitive object={sceneData} />
  );
};

export default Model;