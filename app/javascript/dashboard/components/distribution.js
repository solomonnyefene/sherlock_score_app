import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom'
import { find, kebabCase } from 'lodash';
import classNames from 'classnames';
import BarChart from 'components/bar_chart';
import { percentage } from 'util/format';
import lookup from 'decorators/lookup';

const BAR_COLORS = {
  1: '#f4aa33', // orange (Least Engaged)
  2: '#f2e335', // yellow (Passive)
  3: '#4a90e1', // blue   (Engaged)
  4: '#5ec29f'  // green  (Most Engaged)
};

const LABELS = {
  1: 'Least Engaged',
  2: 'Passive',
  3: 'Engaged',
  4: 'Most Engaged'
};

const SCORE_RANGE_TO_DEFAULT_ID = [ null, 4, 3, 2, 1 ]

@lookup({
  id: 'segmentMetadataQuery',
  path: ({ score }) => `/scores/${score.id}/segments`,
  params: {
    metadata: true
  }
})
class Distribution extends Component {
  static propTypes = {
    counts: PropTypes.array.isRequired,
    total: PropTypes.number.isRequired
  };

  _onClick ({ activePayload: [{ payload: { score_range } }] }) {
    const {
      segmentMetadataQuery: { data },
      history
    } = this.props

    const segment = data.segments.find(s => s.default_segment_id === SCORE_RANGE_TO_DEFAULT_ID[score_range])

    this._linkToSegment(segment.id)
  }

  _linkToSegment (id) {
    const { history } = this.props;

    history.push(`/segments/${ id }`);
  }

  render () {
    const { counts = [], total } = this.props;
    const chartData = counts.map(({ score_range, count }) => ({
      name: `${LABELS[score_range]} (${percentage(count / total, 1)})`,
      value: count / total,
      fill: BAR_COLORS[score_range],
      score_range
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart
          data={chartData}
          tickFormatter={percentage}
          onClick={e => this._onClick(e)}
        />
      </div>
    );
  }
}

export default withRouter(Distribution);
