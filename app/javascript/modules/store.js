import Freezer from 'freezer-js'
import { authState } from './auth'
import { accountState } from './account'
import { productState } from './product'

const store = new Freezer({
  auth: authState,
  account: accountState,
  product: productState
})

export default store
