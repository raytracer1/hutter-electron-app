const getMapping = (allMappings, origin) => {
  let curMapping = origin;

  const storeMapping = allMappings?.find(
    (item) => item.origin === origin
  );
  if (storeMapping) {
    curMapping = storeMapping.mapping;
  }

  return curMapping;
};

export default getMapping;