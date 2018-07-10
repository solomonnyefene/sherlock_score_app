import React from 'react'

export const ScoreContext = React.createContext({
  name: 'New Score Profile',
  showFilter: false,
  lookback: 7,
  event_weights: [],
  filter: null,
  updateName: () => {},
  updateLookback: () => {},
  addWeightedEvent: () => {},
  removeWeightedEvent: () => {},
  updateWeightedEvent: () => {}
})

export function withScore(Component) {
  return function ScoredComponent(props) {
    return (
      <ScoreContext.Consumer>
        {score => <Component {...props} score={score} />}
      </ScoreContext.Consumer>
    )
  }
}
