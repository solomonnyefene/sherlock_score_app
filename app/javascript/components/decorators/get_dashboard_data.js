import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { any, isNull } from 'underscore';
import { get } from 'util/request_helpers';

const getDashboardData = ({ loader = null } = {}) => (
  ComposedComponent => (
    class GetDashboardData extends Component {
      static propTypes = {
        score: PropTypes.object.isRequired
      }

      state = {
        activeUserCount: null,
        topUsers: null,
        averageScore: null,
        breakdown: null,
        scoreQuantiles: null
      }

      componentDidMount() {
        this.getDashboardData();
      }

      getDashboardData () {
        const { score } = this.props;
        const url = `/scores/${score.id}/dashboard`;

        get(url, ({ active_user_count, top_users, average_score, breakdown, score_quantiles }) => {
          this.setState({
            activeUserCount: active_user_count,
            topUsers: top_users,
            averageScore: average_score,
            breakdown: breakdown,
            scoreQuantiles: score_quantiles
          });
        })
      }

      render() {
        const { activeUserCount, topUsers, averageScore, breakdown, scoreQuantiles } = this.state;

        if (any([activeUserCount, topUsers, averageScore, breakdown, scoreQuantiles], isNull)) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>
      }
    }
  )
);

export default getDashboardData;
