export default (schemaError, objToValid) => {
  if (typeof objToValid !== "object") {
    throw new Error("is not object");
  }

  const itemError = schemaError.find(
    item => objToValid[item.key] === undefined
  );

  if (itemError) {
    throw new Error(itemError.message);
  }

  return objToValid;
};
