import React, { Component } from 'react';
import PropTypes from 'prop-types';
import getScore from 'components/decorators/get_score';
import { get } from 'util/request_helpers';
import { any, isNull } from 'underscore';

const getEvent =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      @getScore({ loader: <h1>Loading…</h1> })
      class getEvent extends Component {
        state = {
          event: null,
          topUsers: null,
          occurrencesOverTime: null,
          peopleOverTime: null,
          lastExport: null
        };

        static propTypes = {
          score: PropTypes.object.isRequired
        };

        componentWillMount() {
          const { id, score } = this.props;
          const url = `/scores/${score.id}/event/${id}`;

          get(url, ({ event, top_users, occurrences_over_time, people_over_time, last_export }) => {
            this.setState({
              event,
              topUsers: top_users,
              occurrencesOverTime: occurrences_over_time,
              peopleOverTime: people_over_time,
              lastExport: last_export
            });
          });
        }

        render() {
          const requiredData = [
            this.state.event,
            this.state.topUsers,
            this.state.occurrencesOverTime,
            this.state.peopleOverTime,
            this.state.lastExport
          ];

          if (any(requiredData, isNull)) {
            return loader;
          }

          return <ComposedComponent {...this.props} {...this.state}/>;
        }
      }

export default getEvent;
