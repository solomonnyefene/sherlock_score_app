const queryStore = {}

const cacheQueryResult = function cacheQueryResult(key, result) {
  queryStore[key] = result
}

export default queryStore
export {
  cacheQueryResult
}
