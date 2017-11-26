import Freezer from 'freezer-js'
import { authState } from './auth'

const store = new Freezer({
  auth: authState
})

export default store
