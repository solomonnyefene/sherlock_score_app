import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { any, isNull } from 'underscore';

const getRequestConfig = token => ({
  method: 'GET',
  credentials: 'same-origin',
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    'X-CSRF-Token': token
  }
});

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
        const token = document.querySelector('[name=csrf-token]').getAttribute('content');
        const url = `/scores/${score.id}/dashboard`;

        window.fetch(url, getRequestConfig(token)).then(results => results.json()).then(json => {
          const { active_user_count, top_users, average_score, breakdown, score_quantiles } = json;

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
