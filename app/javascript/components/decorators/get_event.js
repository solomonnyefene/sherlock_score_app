import React, { Component } from 'react';
import PropTypes from 'prop-types';
import getScore from 'components/decorators/get_score';
import { get } from 'util/request_helpers';

const getEvent =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      @getScore({ loader: <h1>Loading…</h1> })
      class getEvent extends Component {
        state = {
          event: null,
          topUsers: null,
        };

        static propTypes = {
          score: PropTypes.object.isRequired
        };

        componentWillMount() {
          const { id, score } = this.props;
          const url = `/scores/${score.id}/event/${id}`;

          get(url, ({ event, top_users }) => {
            this.setState({ event, topUsers: top_users })
          });
        }

        render() {
          const { event, topUsers } = this.state;

          if (!event && !topUsers) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getEvent;
