import React, { Component } from 'react'
import PropTypes from 'prop-types'
import Scores from 'collections/scores'
import Score from 'models/score'
import getEvents from './get_events'

const DEFAULT_CONFIG = {
  lookback: 604800000,
  event_weights: []
}

const getScore =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      @getEvents({ loader })
        class GetScore extends Component {
          static propTypes = {
            product: PropTypes.object.isRequired,
            events: PropTypes.object.isRequired
          }

          state = {
            score: null
          }

          componentWillMount() {
            this.getScore()
          }

          getScore = () => {
            const { product } = this.props
            const scores = new Scores(null, { product })

            scores.fetch()
              .then(() => {
                const score = scores.at(0) || new Score({ product_id: product.get('id'), ...DEFAULT_CONFIG }, { product });

                this.setState({ score })
              })
          }
          render() {
            if (!this.state.score) {
              return loader
            }

            return <ComposedComponent {...this.props} {...this.state} />
          }
        }

export default getScore
