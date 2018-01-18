import React, { Component } from 'react'
import PropTypes from 'prop-types'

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
        breakdown: null
      }

      componentDidMount() {
        this.getDashboardData();
      }

      getDashboardData () {
        const { score } = this.props;
        const token = document.querySelector('[name=csrf-token]').getAttribute('content');
        const url = `/scores/${score.id}/dashboard`;

        window.fetch(url, getRequestConfig(token)).then(results => results.json()).then(json => {
          const { active_user_count, top_users, average_score, breakdown } = json;

          this.setState({
            activeUserCount: active_user_count,
            topUsers: top_users,
            averageScore: average_score,
            breakdown: breakdown
          });
        })
      }

      render() {
        const { activeUserCount, topUsers, averageScore, breakdown } = this.state;

        if (activeUserCount === null || topUsers === null || averageScore === null || breakdown === null) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>
      }
    }
  )
);

export default getDashboardData;
