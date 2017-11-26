import store from '../store'

const SCAR_COOKIE_NAME = '_score_app_rails_session'
const LOGIN = 'auth:login'
const FETCH_CURRENT_USER = 'auth:fetchCurrentUser'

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
    state = state.set('fetchingCurrentUser', true)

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
      .then(({ data: { user } }) => {
        state = state.set({
          fetching: false,
          currentUser: user
        })
        store.emit(LOGIN, user)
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
