// context.js contains any context objects that are relevant across the app.
import React from 'react'

/**
 * SessionContext is a React Context instance of any session
 * values that are relevant across the app.
 */
export const SessionContext = React.createContext({
  scoreId: null,
  setScoreId: () => {}
})

export function withSession(Component) {
  return function ScoredComponent(props) {
    return (
      <SessionContext.Consumer>
        {session => <Component {...props} session={session} />}
      </SessionContext.Consumer>
    )
  }
}
