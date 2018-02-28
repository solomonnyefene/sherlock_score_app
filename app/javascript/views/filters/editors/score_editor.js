import PropTypes from 'prop-types';
import React, { Component } from 'react';
import BackboneConnections from 'higher_orders/backbone_connections';
import Scores from 'collections/scores'

class ScoreEditor extends Component {
  static contextTypes = {
    product: PropTypes.object
  }

  componentDidMount() {
    const { product } = this.context
    const { filter, filterValues: { score }  } = this.props

    if (!score) {
      // Default to the first scoring profile. When we have some sort of session store
      // and multi-profile support we'll get the ID from the store.
      const scores = new Scores(null, { product })

      scores.fetch().then(() => {
        const score = scores.at(0)
        filter.set({ score });
      })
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
