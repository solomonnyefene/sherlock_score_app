import React, { Component } from 'react';
import PropTypes from 'prop-types';
import getScore from 'components/decorators/get_score';
import { get } from 'util/request_helpers';
import { any, isNull } from 'underscore';

const getSummary = ({ loader = null } = {}) => (
  ComposedComponent => (
    class GetSummary extends Component {
      state = {
        activeUserCount: null,
        averageScore: null
      };

      static propTypes = {
        score: PropTypes.object.isRequired
      };

      componentDidMount() {
        const { score } = this.props;
        const path = `/scores/${score.id}/dashboard/summary`;

        get(path, ({ active_user_count, average_score }) => {
          this.setState({
            activeUserCount: active_user_count,
            averageScore: average_score
          });
        })
      }

      render() {
        const { activeUserCount, averageScore } = this.state;

        if (any([activeUserCount, averageScore], isNull)) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>;
      }
    }
  )
);

export default getSummary;
