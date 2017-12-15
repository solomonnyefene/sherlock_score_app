import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Index from 'segments/overview';
import Product from 'models/product';
import Scores from 'collections/scores';
import Score from 'models/score';
import queryMount from 'query/mount';

const DEFAULT_CONFIG = {
  lookback: 604800000,
  event_weights: []
};

const BINS = 'bins';
const QUANTILES = 'quantiles';

class SegmentsOverview extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired
  };

  state = {
    product: null,
    score: null,
    events: null
  };

  componentDidMount () {
    this._beforeAction();
  }

  _beforeAction () {
    const { product } = this.props;
    queryMount(BINS, 'score_quantiles', product);
    queryMount(QUANTILES, 'score_counts', product);
  }

  render () {
    const { product, score, events } = this.state;

    if (product && score && events) {
      return <Index product={product} score={score} events={events} />;
    } else {
      return <p>Loading...</p>;
    }
  }
}

export default SegmentsOverview;
