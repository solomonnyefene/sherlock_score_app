import store from 'modules/store'
import { LOGIN } from 'modules/auth/controller'
import { object } from 'underscore'

export const FETCH_ACCOUNTS = 'account:fetchAccountsByUserId'
export const FETCH_ACCOUNTS_SUCCESS = 'account:fetchAccountsByUserId::success'

// Singleton, bro.
let instance = null

class AuthController {
  constructor() {
    if (!instance) {
      instance = this
    }

    this.setupReactions()

    return instance
  }

  setupReactions() {
    store.on(LOGIN, user => this.fetchAccountsByUserId(user.id))
    store.on(FETCH_ACCOUNTS, this.fetchAccountsByUserId)
  }

  fetchAccountsByUserId(userId) {
    store.get().account.set('fetching', true)

    fetch('/accounts', { credentials: 'same-origin' })
      .then(r => r.json())
      .then(accounts => {
        const state = store.get().account

        // Normalize our data.
        const ids = accounts.map(a => a.id)
        const byId = object(ids, accounts)

        // New account data.
        const updates = {
          fetching: false,
          data: {
            ids,
            byId,
          }
        }

        // Set a default account if none is set.
        if (!state.currentAccountId) {
          // Uhh, if no accounts exist we're fucked.
          updates.currentAccountId = ids[0]
        }

        // Push our updates.
        const { currentAccountId } = state.set(updates)
        store.emit(FETCH_ACCOUNTS_SUCCESS, currentAccountId)
      })
      .catch(err => {
        console.error(err)
        const state = store.get().account
        state.set({
          error: err,
          fetching: false
        })
      })
  }
}

export default AuthController
