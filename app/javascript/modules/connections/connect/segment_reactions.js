import { object, pluck } from 'underscore'
import store from './segment_store'

export const UPDATE_WRITE_KEY = 'connections/connect_segment/WRITE_KEY'
const updateWriteKey = writeKey => store.get().set('writeKey', writeKey)

// Define listeners so we can overreact.
store.on(UPDATE_WRITE_KEY, updateWriteKey)
