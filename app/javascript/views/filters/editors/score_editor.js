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
    const { filter, filterValues  } = this.props

    if (!filterValues.score) {
      filter.set({ score });
    }

    this.setScoreComparisonMode()
  }

  setScoreComparisonMode = () => {
    const { filter, key  } = this.props

    if (key === 'has_score_increase') {
      filter.set({ score_comparison_mode: 'increase' })
    } else if (key === 'has_score_decrease') {
      filter.set({ score_comparison_mode: 'decrease' })
    }

    if (filter.get('comparisonMode') === 'any_value') {
      filter.set({ 'comparisonMode': 'greater_than' })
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
