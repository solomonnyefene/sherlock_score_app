import Freezer from 'freezer-js'
import { authState } from './auth'
import { accountState } from './account'
import { productState } from './product'
import { connectionState } from './connection'

const store = new Freezer({
  auth: authState,
  account: accountState,
  product: productState,
  connection: connectionState
})

export default store
