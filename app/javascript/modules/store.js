import Freezer from 'freezer-js'
import { authState } from './auth'
import { accountState } from './account'

const store = new Freezer({
  auth: authState,
  account: accountState
})

export default store
