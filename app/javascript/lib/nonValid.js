export default (obj, schemaError) => {
  if (typeof obj !== "object") {
    throw new Error("is not object");
  }

  return schemaError.find(item => obj[item.key] === undefined);
};
