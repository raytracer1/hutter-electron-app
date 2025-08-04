import { useState, useEffect, useRef, useCallback } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader";
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import axios from "axios";
import * as THREE from "three";
import MemoizedConfigurator from "../Configurator";
import loadModelTextures from "../../utills/configurator/loadModelTextures";
import useCachedMaterials from "../../utills/configurator/useCachedMaterials";
import useCachedLogoMaterials from "../../utills/configurator/useCachedLogoMaterials";
import useCachedTexture from "../../utills/configurator/useCachedTexture";
import createMaterial from "../../utills/configurator/createMaterial";
import getViewDistance from "../../utills/configurator/getViewDistance";
import generateFullPrintTex from "../../utills/configurator/generateFullPrintTex";
import useCachedHdr from "../../utills/configurator/useCachedHdr";
import constructUploadDesigns from "../../utills/configurator/constructUploadDesigns";
import extractLogoImages from "../../utills/configurator/extractLogoImages";
import extractLogoDesigns from "../../utills/configurator/extractLogoDesigns";
import constructLogosInfo from "../../utills/configurator/constructLogosInfo";
import getAllPatterns from "../../utills/configurator/getAllPatterns";
import loadImgTexture from "../../utills/configurator/loadImgTexture";
import isValidHexColor from "../../utills/configurator/isValidHexColor";
import hexToRgba from "../../utills/configurator/hexToRgba";
import rgbaToHex from "../../utills/configurator/rgbaToHex";
import loadAnimation from "../../utills/configurator/loadAnimation";
import extractColor from "../../utills/configurator/extractColor";
import caculateUvInfo from "../../utills/configurator/caculateUvInfo";
import {
  MAT_MAP_TYPES,
  DEFAULT_LOGO_SCALE,
  DEFAULT_LOGO_TILING,
  CAMERA_FOV,
  ENV_DEFAULT,
} from "../../constants/constants";
import { IMAGE_CATEGORIES } from "../../utills/imageCategories";

const SERVER_URL = import.meta.env.VITE_SERVER_URL;
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath("/libs/draco/");
const loader = new GLTFLoader();
loader.setDRACOLoader(dracoLoader);
loader.setMeshoptDecoder(MeshoptDecoder);

const Customizer = ({ productId, userId }) => {
  const profileLoading = false;
  const profileColors = {};
  const profileLogos = {};
  const loginState = {};

  const [isReady, setIsReady] = useState(false);
  const [submitEnd, setSubmitEnd] = useState(true);

  /* all patterns */
  const allPatternPrintsRef = useRef([]);

  /* hdr setting */
  const { loadHdri } = useCachedHdr();
  const environmentRef = useRef({ ...ENV_DEFAULT });
  const hdrTextureRef = useRef(null);

  /* model data */
  const [modelLoading, setModelLoading] = useState("init");
  const modelLoadingRef = useRef("init");

  const modelTexturesRef = useRef(null);
  const sceneDataRef = useRef(null);
  const posesCountRef = useRef(1);
  const distanceInfoRef = useRef({
    box: null,
    minDistance: 0,
    maxDistance: Infinity,
    viewDistance: 0,
  });

  const animationSceneDataRef = useRef(null);
  const animationMappingsRef = useRef([]);
  const [animations, setAnimations] = useState([]);
  const mixerRef = useRef(null);

  const captureSettingsRef = useRef([]);
  const zoomSettingRef = useRef({
    near: null, far: null,
  });
  const modelUvRef = useRef(0);
  const logoTilingRef = useRef(DEFAULT_LOGO_TILING);
  const [curFullPrintType, setCurFullPrintType] = useState("");
  const fullPrintTexRef = useRef(null);
  const fullPrintMaskCountRef = useRef(0);
  const [curFullPrintColors, setCurFullPrintColors] = useState([]);
  const knitPrintTexRef = useRef(null);

  /* model parts */
  const modelPartsRef = useRef([]);
  const partsMaterialRef = useRef([]);
  const materialPartsRef = useRef([]);
  const viewSettingsRef = useRef([]);

  /* product info */
  const productRef = useRef(null);
  const logoMaterialsRef = useRef([]);
  /* product color design */
  const productColorDesignsRef = useRef([]);
  /* product logo design */
  const productLogoImageUrlsRef = useRef([]);
  const productLogoDesignsRef = useRef([]);
  const productLogoSlotsRef = useRef(0);

  /* pattern design */
  const [curPatternPrints, setCurPatternPrints] = useState([]);

  /* after swap color and logo */
  const swapColorDesignsRef = useRef([]);
  const swapLogoImageUrlsRef = useRef([]);
  const swapLogoImagesRef = useRef([]);
  const swapLogoDesignsRef = useRef([]);

  const getMaterials = useCachedMaterials();
  const getLogoMaterials = useCachedLogoMaterials();
  const { getTexture } = useCachedTexture();

  const loadUserData = useCallback(() => {
  }, [userId]);
 /* fetch model and material */
  const fetchModelAndMaterials = useCallback(async (
    environment,
    baseModelUrl,
    modelTexturesUrl,
    fullPrintUrls,
    fullPrintColors,
    curKnitPrintUrl,
    partsMaterial,
    partsDesign,
    viewSettings,
    logoImageUrls,
    logoDesigns,
  ) => {
    /* environment */
    environmentRef.current = environment;
    hdrTextureRef.current = await loadHdri(`${environment.envMap.url ?? "/light/default.exr"}`);

    /* model textures */
    modelTexturesRef.current = await loadModelTextures(modelTexturesUrl);

    /* design prints */
    const fullPrintTexs = [];
    for (const fullPrintUrl of fullPrintUrls) {
      const newFullPrintTex = await getTexture(fullPrintUrl);
      if (newFullPrintTex) {
        fullPrintTexs.push(newFullPrintTex.clone());
      }
    }
    fullPrintTexRef.current = generateFullPrintTex(fullPrintTexs);

    const finalFullPrintColors = fullPrintColors ? fullPrintColors : [];
    while (finalFullPrintColors.length < fullPrintTexs.length) {
      finalFullPrintColors.push('#000000');
    }
    setCurFullPrintColors(finalFullPrintColors);

    if (fullPrintUrls?.length > 0) {
      const kParts = fullPrintUrls[0].split("/");
      if (kParts) {
        const newFullPrintType = kParts?.[kParts.length - 2];
        setCurFullPrintType(newFullPrintType || "");
      }
    }
    fullPrintMaskCountRef.current = fullPrintTexRef.current?.altasCount || 0;

    if (curKnitPrintUrl) {
      knitPrintTexRef.current = await getTexture(curKnitPrintUrl);
    }

    /* parts materials */
    const newPartsMaterial = [];
    for (var part of partsMaterial) {
      /* fetch materials list */
      const response = await getMaterials(part.material);

      if (response.status === 200) {
        const textures = { ...response.data[part.material] };

        /* fetch texture map basecolor, normal etc */
        for (const key in textures[part.variation]) {
          const lowerKey = key.toLowerCase();
          const mapItem = MAT_MAP_TYPES.find(
            (item) => item.origin === lowerKey
          );
          if (mapItem) {
            const path = textures[part.variation][key];
            const texture = await getTexture(path);
            if (texture) {
              part.selectedTextureLoaded = {
                ...part.selectedTextureLoaded,
                [mapItem.map_name_in_threejs]: texture.clone(),
              };
            }
          }
        }
      }

      newPartsMaterial.push(part);
    }
    partsMaterialRef.current = newPartsMaterial;

    /* logo images */
    productLogoImageUrlsRef.current = [...logoImageUrls];
    productLogoDesignsRef.current = [...logoDesigns];

    /* model data info */
    posesCountRef.current = 1;

    loader.load(
      baseModelUrl,
      async (node) => {
        let finalScene = null;
        node.scene.name = "static";
        const poseNode = node?.scene?.children?.find((item) => item.name === "Pose_1");
        if (poseNode) {
          posesCountRef.current = node.scene.children.length;
          finalScene = node.scene;
        } else {
          if (node?.animations?.length > 0) {
            mixerRef.current = new THREE.AnimationMixer(node.scene);
            setAnimations(node.animations);
          }
          finalScene = new THREE.Group();
          finalScene.add(node.scene);
        }

        const filterItems = [];
        if (posesCountRef.current !== 1) {
          poseNode.traverse((item) => {
            if (item.isMesh && item.name !== "scene") {
              filterItems.push(item);
            }
          });
        } else {
          node.scene.traverse((item) => {
            if (item.isMesh && item.name !== "scene") {
              filterItems.push(item);
            }
          });
        }

        sceneDataRef.current = finalScene;

        const boundingBox = new THREE.Box3();
        const tempBox = new THREE.Box3();

        const newModelParts = [];
        const newViewSettings = [];
        const newColorDesigns = [];
        const newCurPatternPrints = [];

        for (const item of filterItems) {
          /* sum bounding box */
          item.geometry.computeBoundingBox();
          tempBox
            .copy(item.geometry.boundingBox)
            .applyMatrix4(item.matrixWorld);

          if (item.bindMatrixInverse) {
            tempBox.applyMatrix4(item.bindMatrixInverse);
          }
          boundingBox.union(tempBox);

          let partName = item.name;
          if (posesCountRef.current > 1) {
            partName = item.name.slice(3);
            item.name = partName;
          }

          const { linearInfo, radialInfo } = caculateUvInfo(item);

          const newModelPart = {
            key: partName,
            node: item,
            linearInfo: linearInfo,
            radialInfo: radialInfo,
          };

          let newViewSetting = null;
          if (viewSettings?.[partName]) {
            newViewSetting = {
              ...viewSettings?.[partName]
            };
          }

          const designItem = partsDesign.find(
            (dItem) => partName === dItem.key
          );

          const newColorDeisgn = extractColor(designItem, radialInfo);
          
          const newCurPatternPrint = {
            type: designItem?.pattern?.type ?? 0,
            key: (designItem?.pattern?.type ?? 0) === 0 ?
              designItem?.pattern?.name ?? "" : parseInt(designItem?.pattern?.name ?? "0"),
            color: designItem?.pattern?.color ?? "#000000",
            scale: designItem?.pattern?.scale ?? DEFAULT_LOGO_SCALE,
            rotate: designItem?.pattern?.rotate ?? 0,
            pos: {
              x : designItem?.pattern?.pos?.x ?? 0,
              y : designItem?.pattern?.pos?.y ?? 0,
            },
          };

          productLogoDesignsRef.current.push(...(designItem?.logoDesigns ?? []));

          newModelParts.push(newModelPart);
          newViewSettings.push(newViewSetting);
          newColorDesigns.push(newColorDeisgn);
          newCurPatternPrints.push(newCurPatternPrint);
        }

        const minDistance = Math.max(
          boundingBox.max.x, Math.abs(boundingBox.min.x),
          boundingBox.max.y, Math.abs(boundingBox.min.y),
          boundingBox.max.z, Math.abs(boundingBox.min.z)
        );

        const viewDistance = getViewDistance(
          boundingBox,
          new THREE.Vector3(0, 0, 0),
          CAMERA_FOV
        );

        distanceInfoRef.current.box = { ...boundingBox };
        distanceInfoRef.current.minDistance = minDistance * 1.1;
        distanceInfoRef.current.maxDistance = minDistance * 6.0;
        distanceInfoRef.current.viewDistance = viewDistance;
        modelPartsRef.current = [...newModelParts];

        if (posesCountRef.current > 1) {
          const curPosesCount = posesCountRef.current;
          for (let i = 1; i < curPosesCount; i++) {
            for (let j = 0; j < newModelParts.length; j++) {
              const curPosePart = newModelParts[j].key + i;
              let poseViewSetting = null;
              if (viewSettings?.[curPosePart]) {
                poseViewSetting = {
                  ...viewSettings?.[curPosePart]
                };
              }
              newViewSettings.push(poseViewSetting);
            }
          }
        }
        viewSettingsRef.current = newViewSettings;

        productColorDesignsRef.current = newColorDesigns;
        setCurPatternPrints(newCurPatternPrints);
        productLogoSlotsRef.current = productLogoDesignsRef.current.length;
        modelLoadingRef.current = "success";

        if (!(animationSceneDataRef.current)) {
          await loadAnimation(
            baseModelUrl,
            loader,
            sceneDataRef,
            animationSceneDataRef,
            animationMappingsRef,
            mixerRef,
            setAnimations
          );
        }

        setModelLoading("success");
      },
      null,
      () => {
        environmentRef.current = environment;
        modelPartsRef.current = [];
        modelLoadingRef.current = "failed";
        setModelLoading("failed");
      }
    );
  }, []);

  /* fetch product */
  const fetchProduct = useCallback(async (productId) => {
    const allPatterns = await getAllPatterns();
    allPatternPrintsRef.current = allPatterns;

    const response = await axios.get(`${SERVER_URL}/api/v1/products/${productId}`);
    if (response.status !== 200) {
      return;
    }

    const data = response.data;
    if (!data) {
      return;
    }

    const newEnvironment = { ...ENV_DEFAULT, ...data?.environment };

    if (data?.modelUV) {
      modelUvRef.current = data.modelUV;
    }

    captureSettingsRef.current = data?.captures || [];

    if (data?.zoom?.near) {
      zoomSettingRef.current.near = data.zoom.near;
    }
    if (data?.zoom?.far) {
      zoomSettingRef.current.far = data.zoom.far;
    }

    const parts = data?.materials;
    const partsMaterial = Object.keys(parts).map((key) => {
      return {
        ...parts[key],
        key: key,
        patternAllowed: parts[key]?.patternAllowed ?? true,
        logoAllowed: parts[key]?.logoAllowed ?? true,
        colorLimit: parts[key]?.colorLimit ?? false,
        allowedColors: parts[key]?.allowedColors ?? [],
      };
    });

    productRef.current = {
      name: data?.name || "",
      price: data?.priceTier?.[0]?.price || 0,
    };

    if (data?.logoTiling) {
      logoTilingRef.current = data.logoTiling;
    }
    logoMaterialsRef.current = data?.logoMaterials || [];

    const fullPrintColors = data?.primaryDesign?.fullPrintColors || [];
    const logoImageUrls = data?.primaryDesign?.logoImages || [];
    const logoDesigns = data?.primaryDesign?.logoDesigns || [];
    const designParts = data?.primaryDesign?.designParts;
    const partsDesign = [];
    partsMaterial.forEach((item) => {
      const key = item.key;
      partsDesign.push({
        key: key,
        color: designParts?.[key]?.color,
        colorInfo: designParts[key]?.colorInfo,
        pattern: designParts?.[key]?.pattern,
        logoDesigns: designParts?.[key]?.logoDesigns || [],
      });
    });

    fetchModelAndMaterials(
      newEnvironment,
      data.baseModel,
      data?.textures,
      data?.fullPrints,
      fullPrintColors,
      data?.knitPrint,
      partsMaterial,
      partsDesign,
      data?.viewSettings,
      logoImageUrls,
      logoDesigns,
    );
  }, []);

  useEffect(() => {
    if (productId && modelLoadingRef.current === "init") {
      loadUserData();
      modelLoadingRef.current = "loading";
      setModelLoading("loading");
      fetchProduct(productId);
    }
  }, [productId, modelLoadingRef, loadUserData, fetchProduct]);

  useEffect(() => 
    {
      const constructScene = async () => {
        setIsReady(false);

        const partsCount = modelPartsRef.current?.length;
        const newMaterialParts = [];

        /* swap color */
        {
          const colors = productColorDesignsRef.current?.map((item) => {
            if (item.color.includes("#")) {
              return hexToRgba(item.color);
            } else if (item.color.includes("rgba")) {
              return hexToRgba(rgbaToHex(item.color));
            } else {
              return item.color;
            }
          });

          const uniqueColors = colors?.filter((color, index) => {
            return colors?.indexOf(color) === index;
          });

          swapColorDesignsRef.current =
            productColorDesignsRef.current.map((item, index) => {
              const material = partsMaterialRef.current?.[index];
              let source = "product"
              let color = item.color;

              if (material) {
                const colorLimit = material?.colorLimit ?? false;
                if (!colorLimit && profileColors.length > 0) {
                  const preIndex = uniqueColors.findIndex(
                    uColor => uColor === colors[index]
                  );

                  if (preIndex < profileColors.length) {
                    if (isValidHexColor(profileColors?.[preIndex]?.color)) {
                      source = "profile";
                      color = hexToRgba(profileColors[preIndex].color);
                    }
                  }
                }
              }

              return {
                ...item,
                source: source,
                color: color
              }
            }
          );
        }

        const uniqueFullPrintColors = curFullPrintColors?.filter((color, index) => {
          return curFullPrintColors?.indexOf(color) === index;
        });

        const swapFullPrintColors = curFullPrintColors.map((pColor) => {
          let color = pColor;

          if (profileColors.length > 0) {
            let preIndex = uniqueFullPrintColors.findIndex(
              uColor => uColor === pColor
            );
            preIndex += 1;

            if (preIndex < profileColors.length) {
              if (isValidHexColor(profileColors?.[preIndex]?.color)) {
                color = profileColors[preIndex].color;
              }
            }
          }

          return color;
        });

        const fullPrintInfo = {
          type: "full",
          texture: fullPrintTexRef.current?.texture,
          divide : fullPrintTexRef.current?.divide || 1,
          altasCount: fullPrintTexRef.current?.altasCount || 0,
          colors: swapFullPrintColors
        };

        let newSwapLogoImageUrls = [];

        const patternPrintColors = curPatternPrints.map(
          (patternPrint) => patternPrint?.color || "#ffffff"
        );
        const uniquePatternPrintColors = patternPrintColors?.filter((color, index) => {
          return patternPrintColors?.indexOf(color) === index;
        });

        const newCurPatternPrints = [ ...curPatternPrints ];
        newCurPatternPrints.forEach((curPatternPrint) => {
          let imageUrl = null;
          if (curPatternPrint.type !== 0) {

            imageUrl = productLogoImageUrlsRef.current?.[curPatternPrint.key];

            let imageIndex = -1;
            if (imageUrl) {
              imageIndex = newSwapLogoImageUrls.findIndex(
                (item) => item === imageUrl
              );
              if (imageIndex < 0) {
                newSwapLogoImageUrls.push(imageUrl);
                imageIndex = newSwapLogoImageUrls.length - 1;
              }
            }
            curPatternPrint.key = imageIndex;
          }

          let color = curPatternPrint?.color || "#ffffff";

          if (profileColors.length > 0) {
            let preIndex = uniquePatternPrintColors.findIndex(
              uColor => uColor === color
            );
            preIndex += 1;

            if (preIndex < profileColors.length) {
              if (isValidHexColor(profileColors?.[preIndex]?.color)) {
                curPatternPrint.color = profileColors[preIndex].color;
              }
            }
          }
        });

        /* swap logo */
        const profileLogoImages = IMAGE_CATEGORIES.map((categoryItem) => ({
          category: categoryItem.value,
          index: 0,
          images: []
        }));
        profileLogos.forEach((logoImage) => {
          const category = logoImage.category;
          const profileLogoImage = profileLogoImages.find(
            (item) => item.category === category
          );
          if (profileLogoImage) {
            profileLogoImage.images.push(logoImage.url);
          }
        });
        const allSwapLogoDesigns = productLogoDesignsRef.current?.map((item, index) => {
          const swap = item?.swap ?? "logo";
          let imageUrl = null;
          let source = "";

          const profileLogoImage = profileLogoImages.find(
            (profileLogoImage) => profileLogoImage.category === swap
          );
          if (profileLogoImage) {
            source = swap;
            const images = profileLogoImage.images;
            imageUrl = images?.[profileLogoImage.index];
            profileLogoImage.index++;
          }

          if (!imageUrl) {
            source = "product";
            imageUrl = productLogoImageUrlsRef.current?.[item.imageIndex];
          }

          let insertLogoDesign = null;

          insertLogoDesign = { ...item, source: source };

          let imageIndex = -1;
          if (imageUrl) {
            imageIndex = newSwapLogoImageUrls.findIndex(
              (item) => item === imageUrl
            );
            if (imageIndex < 0) {
              newSwapLogoImageUrls.push(imageUrl);
              imageIndex = newSwapLogoImageUrls.length - 1;
            }
          }

          insertLogoDesign.imageIndex = imageIndex;

          return insertLogoDesign;
        });

        swapLogoImageUrlsRef.current = newSwapLogoImageUrls;

        const newSwapLogoImages = await extractLogoImages(
          newSwapLogoImageUrls
        );
        const newSwapLogoDesigns = await extractLogoDesigns(
          0,
          allSwapLogoDesigns,
          newSwapLogoImages,
          getLogoMaterials,
          getTexture
        );
        swapLogoImagesRef.current = newSwapLogoImages;
        swapLogoDesignsRef.current = newSwapLogoDesigns;
        const logosInfo = constructLogosInfo(newSwapLogoImages, newSwapLogoDesigns);

        for (let index = 0; index < partsCount; index++) {
          let patternPrintInfo = null;
          const curPatternPrint = newCurPatternPrints?.[index];
          if (!fullPrintInfo.texture) {
            let patternTex = null;
            if (curPatternPrint?.type === 0 && curPatternPrint?.key !== "") {
              const patternItem = allPatternPrintsRef.current.find(
                (item) => item.key === curPatternPrint.key
              );
              const tempTex = await getTexture(patternItem?.texture);
              if (tempTex) {
                patternTex = tempTex.clone();
              }
            } else if (curPatternPrint?.type === 1 && Number.isInteger(curPatternPrint?.key)){
              const patternImgUrl = newSwapLogoImages?.[curPatternPrint.key]?.imageUrl;
              if (patternImgUrl) {
                patternTex = await loadImgTexture(patternImgUrl);
              }
            }

            if (patternTex) {
              patternPrintInfo = {
                ...curPatternPrint,
                type: "pattern",
                patternType: curPatternPrint.type,
                texture: patternTex,
                colors: [curPatternPrint.color],
              }
            }
          }

          const curPart = modelPartsRef.current[index];

          const material = createMaterial(
            environmentRef.current,
            modelTexturesRef.current,
            fullPrintInfo.texture ? fullPrintInfo : patternPrintInfo,
            knitPrintTexRef.current,
            modelUvRef.current,
            logosInfo,
            logoTilingRef.current,
            curPart,
            partsMaterialRef.current?.[index],
            swapColorDesignsRef.current?.[index],
            null
          );

          curPart.node.material.dispose();
          curPart.node.material = material;
          curPart.node.visible = true;

          if (posesCountRef.current > 1) {
            for (const sItem of sceneDataRef.current?.children) {
              if (sItem.name === "Pose_1") {
                continue;
              }

              sItem.visible = false;

              for (const sItem1 of sItem.children) {
                if (sItem1.isMesh && sItem1.name.slice(3) === curPart.key) {
                  sItem1.name = curPart.key;
                  sItem1.material.dispose();
                  sItem1.material = material;
                }
              }
            }
          }

          newMaterialParts.push({
            key: curPart.key,
            node: curPart.node,
          })
        }

        setCurFullPrintColors(swapFullPrintColors);

        setCurPatternPrints(newCurPatternPrints);

        materialPartsRef.current = newMaterialParts;

        setIsReady(true);
      }

      if (!profileLoading && modelLoading === "success") {
        console.log("construct");
        console.log(materialPartsRef.current);
        constructScene();
      }
    },
    [
      profileLoading,
      modelLoading,
      modelPartsRef,
      animationSceneDataRef
    ]
  );

  /* upload design */
  const configuratorRef = useRef(null);

  const handleSubmit = () => {
    if (configuratorRef.current) {
      createDesign();
    }
  };

  const createDesign = async () => {
    if (!configuratorRef.current) {
      return;
    }
    const designParts = {};

    setSubmitEnd(false);
    const screenshots = configuratorRef.current.getCaptures(
      captureSettingsRef.current
    );
    if (!(screenshots?.length > 0)) {
      setSubmitEnd(true);
      return;
    }

    const logoAndPatternUploadInfo = constructUploadDesigns(
      false,
      swapLogoImagesRef.current || [],
      swapLogoDesignsRef.current || [],
      curPatternPrints,
    );

    const patternDesigns = logoAndPatternUploadInfo.patternDesigns;
    materialPartsRef.current.forEach((item, index) => {
      const colorInfo = swapColorDesignsRef.current?.[index];

      let uploadPattern = null;
      if ((patternDesigns?.[index]?.type === 0 && patternDesigns?.[index]?.key !== "") ||
        (patternDesigns?.[index]?.type === 1 && Number.isInteger(patternDesigns?.[index]?.key))) {
        uploadPattern = {
          ...patternDesigns?.[index],
          name: patternDesigns?.[index]?.key
        }
      }

      designParts[item.key] = {
        colorInfo: {
          color: colorInfo.color ?? "rgba(255,255,255,1)",
          gradientPosition: colorInfo.gradientPosition,
        },
        pattern: uploadPattern,
      };
    });

    const design = {
      productId: productId,
      designType: designType,
      userId: loginState?.user?.user?.userId || "",
      fullPrintColors: curFullPrintColors || [],
      logoImages: logoAndPatternUploadInfo?.logoImages || [],
      logoDesigns: logoAndPatternUploadInfo?.logoDesigns || [],
      designParts: designParts,
      images: screenshots,
    };

    axios
    .post(`${SERVER_URL}/api/v1/design`, design)
    .then(() => {
      setSubmitEnd(true);
    })
    .catch(() => {
      setSubmitEnd(true);
    });
  };

  return (
    <div className="font-inter w-full h-full relative bg-[#F6F6F6]">
      <MemoizedConfigurator
        ref={configuratorRef}
        dashboard={true}
        environmentRef={environmentRef}
        hdrTextureRef={hdrTextureRef}
        isLoading={!isReady}
        /* glb data */
        sceneData={sceneDataRef.current}
        posesCount={posesCountRef.current}
        distanceInfo={distanceInfoRef.current}
        animationSceneData={animationSceneDataRef.current}
        animations={animations}
        mixerRef={mixerRef}
        materialPartsRef={materialPartsRef}
        zoomSettingRef={zoomSettingRef}
        viewSettingsRef={viewSettingsRef}
      />
    </div>
  );
};

export default Customizer;
