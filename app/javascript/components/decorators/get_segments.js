import PropTypes from 'prop-types';
import React, { Component } from 'react';
import getScore from 'components/decorators/get_score';
import { get } from 'util/request_helpers';

const LABELS = ['Most Engaged', 'Engaged', 'Passive', 'Least Engaged'];

const getSegments =
  ({ loader = null } = {}) =>
    ComposedComponent =>
      @getScore({ loader: <h1>Loading...</h1> })
      class GetSegments extends Component {
        state = {
          segments: null
        };

        static propTypes = {
          score: PropTypes.object.isRequired
        };

        componentWillMount() {
          const { score } = this.props;
          const url = `/scores/${score.id}/segments`;

          get(url, ({ segments }) => this.setState({ segments }));
        }

        render() {
          if (!this.state.segments) {
            return loader
          }

          return <ComposedComponent {...this.props} {...this.state}/>
        }
      }

export default getSegments;
