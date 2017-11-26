import store from 'modules/store'

let instance = null

class BaseConnectionController {
  constructor() {
    if (!instance) {
      instance = this
    }

    this.setupReactions()

    return instance
  }

  setupReactions() {

  }
}

export default BaseConnectionController
