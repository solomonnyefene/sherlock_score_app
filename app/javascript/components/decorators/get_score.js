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
  ({ loader = null, censor = false } = {}) =>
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

            // fetch all scores for product
            scores.fetch().then(() => {
              // default to first score or an empty score
              const score = scores.at(0) || new Score({
                product_id: product.get('id'),
                ...DEFAULT_CONFIG
              }, { product });
              const config = score.getConfig();

              // calculate the value at the 90th percentile for winsorization
              if (censor) {
                runQuery(CENSOR, getQuantilesQuery(config.toParams())).then(response => {
                  const { quantile_ranges = [] } = response.results.data[0] || {};
                  const [censor_at = 1, _max] = last(quantile_ranges) || [];
                  const rounded_censor_at = Math.round(censor_at)

                  config.set({ censor_at: rounded_censor_at, rescale: true });
                  this.setState({ score });
                });
              } else {
                this.setState({ score });
              }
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
