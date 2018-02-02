import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { last } from 'underscore';
import Scores from 'collections/scores'
import Score from 'models/score'
import getEvents from './get_events'
import queryMount from 'query/mount';
import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface';
import { TODAY } from 'models/period_types';

const DEFAULT_CONFIG = {
  lookback: 604800000,
  relative_to: TODAY,
  event_weights: []
}

const CENSOR = 'censor';
const NUM_QUANTILES = 10;

const getQuantilesQuery = score => ({
  params: {
    quantiles: NUM_QUANTILES,
    score
  },
  options: {
    sort: null,
    order: null,
    limit: 1000
  }
});

const getScore =
  ({ loader = null, onNoResults = null, censor = false } = {}) =>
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
            const { product } = this.props;

            queryMount(CENSOR, 'score_quantiles', product);
          }

          componentDidMount () {
            const { product } = this.props
            const scores = new Scores(null, { product })

            scores.fetch().then(() => {
              const score = scores.at(0) || new Score({
                product_id: product.get('id'),
                ...DEFAULT_CONFIG
              }, { product });

              this.setState({ score });
            })
          }

          render() {
            const { score } = this.state;

            if (!score) {
              return loader;
            }

            if (score.getConfig().isEmpty() && onNoResults) {
              return onNoResults({...this.props, ...this.state});
            }

            return <ComposedComponent {...this.props} {...this.state} />
          }
        }

export default getScore
