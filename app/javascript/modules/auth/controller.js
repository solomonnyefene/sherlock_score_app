
// Singleton, bro.
let instance = null

class AuthController {
  constructor() {
    if (!instance) {
      instance = this
    }

    alert('Hello from AuthController.')

    return instance
  }
}

export default AuthController
