import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BackboneConnections from 'higher_orders/backbone_connections';
import Scores from 'collections/scores'

class ScoreEditor extends Component {
  static contextTypes = {
    score: PropTypes.object,
    product: PropTypes.object
  }

  componentDidMount() {
    const { product, score } = this.context
    const { filter, filterValues: { score_id }  } = this.props

    if (!score_id) {
      filter.set({ score });
    }
  }
  render () {
    return null
  }
}

ScoreEditor.propTypes = {
  filter: PropTypes.object.isRequired,
  filterValues: PropTypes.shape({
    score: PropTypes.object
  })
};

export default BackboneConnections([
  { propName: 'filter', props: ['score'], full: true }
], ScoreEditor);
