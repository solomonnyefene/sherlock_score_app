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
    const scores = new Scores(null, { product });
    const events = product.getEvents();

    events.load({
      headers: {
        'Authorization': product.getQueryAuth()
      }
    }).then(() => {
      return scores.fetch();
    }).then(() => {
      const score = scores.at(0) || new Score(DEFAULT_CONFIG, { product });

      queryMount(BINS, 'score_quantiles', product);
      queryMount(QUANTILES, 'score_counts', product);

      this.setState({ product, score, events });
    });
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
