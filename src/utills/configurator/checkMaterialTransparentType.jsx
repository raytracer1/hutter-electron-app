const TRANSPARENT_MATERIALS = [
  { material: "Bag_and_Pack",         variation: "Diagonal_Mesh_Fabric",                    type: "transparent"           },
  { material: "Glass",                variation: "Glass",                                   type: "transmission"          },
  // { material: "Knitted",           variation: "Polyester_Dry-Fit_Longhole",           type: "transparent"           },
  // { material: "Knitted",           variation: "Polyester_Dry-Fit_Shorthole",          type: "transparent"           },
  { material: "Knitted",              variation: "Polyester_Spandex_Interlock_Perforated",  type: "transparent"           },
  { material: "Knitted",              variation: "Technical_Mesh",                          type: "transparent"           },
  { material: "Plastic",              variation: "Acrylic_Transparent",                     type: "transmission"          },
  { material: "Plastic",              variation: "Plastic_LDPE",                            type: "transmission"          },
  { material: "Plastic",              variation: "Plastic_PP",                              type: "transmission"          },
  { material: "Plastic",              variation: "Plastic_Tritan_Clear",                    type: "transmission"          },
  { material: "Plastic",              variation: "TPU_Plastic",                             type: "transmission"          },
  { material: "Plastic",              variation: "rPET_Transparent",                        type: "transmission"          },
  { material: "Woven_Fabric",         variation: "Plain Woven Polyester Perforated",        type: "transparent"           },
  { material: "Woven_Fabric",         variation: "Poly_Mesh_Lurex",                         type: "transparent"           },
  { material: "Woven_Fabric",         variation: "Synthetic_Twill_Weave_Perforated",        type: "transparent"           },
  { material: "Woven_Fabric",         variation: "Stiff Woven Mesh",                        type: "transparent"           },
  { material: "Specialty_Material",   variation: "Technical_Invisible",                     type: "transparent"           },
]

const checkMaterialTransparentType = (
  material
) => {
  let transItem = TRANSPARENT_MATERIALS.find(
    (item) => item.material === material?.material && item.variation === material?.variation
  );

  if (transItem) {
    return transItem.type === "transparent" ? 1 : 2;
  } else {
    return 0;
  }
};

export default checkMaterialTransparentType;