import store from 'modules/store'

const SCAR_COOKIE_NAME = '_score_app_rails_session'
export const LOGIN = 'auth:login'
export const FETCH_CURRENT_USER = 'auth:fetchCurrentUser'

// Singleton, bro.
let instance = null

class AuthController {
  constructor() {
    if (!instance) {
      instance = this
    }

    this.setupReactions()
    this.fetchCurrentUser()

    return instance
  }

  setupReactions() {
    store.on(FETCH_CURRENT_USER, this.fetchCurrentUser)
  }

  fetchCurrentUser() {
    let state = store.get().auth
    state = state.set('fetching', true)

    // There's a session, big whoop. Load the user object and emit
    // a "login" event.
    fetch('/me', {
      credentials: 'same-origin'
    })
      .then(response => {
        if (response.redirected) {
          state = state.set({
            fetching: false,
            currentUser: null
          })
          return
        }

        return response.json()
      })
      .then(({ data: { currentUser } }) => {
        state = state.set({
          currentUser,
          fetching: false
        })
        store.emit(LOGIN, currentUser)
      })
      .catch(err => {
        console.error(err)
        state = state.set({
          fetching: false,
          error: err,
          currentUser: null
        })
      })
  }
}

export default AuthController
