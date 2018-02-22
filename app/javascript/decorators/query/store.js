import LZString from 'lz-string'

const storedStore = window.localStorage.getItem('kpop_query_shop')

const queryStore = (storedStore && JSON.parse(LZString.decompress(storedStore))) || {}

const cacheQueryResult = function cacheQueryResult(key, result) {
  queryStore[key] = result
  window.localStorage.setItem('kpop_query_shop', LZString.compress(JSON.stringify(queryStore)))
}

export default queryStore
export {
  cacheQueryResult
}
