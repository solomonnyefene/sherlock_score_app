import Freezer from 'freezer-js'
import { authState } from './auth'

console.log(authState)
const store = new Freezer({
  auth: authState
})

export default store
