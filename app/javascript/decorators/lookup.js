import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { any, isNull, reduce } from 'underscore';
import { get } from 'util/request_helpers';
import { camelCase } from 'lodash';

const lookup = ({ loader = null, path = '/' } = {}) => (
  ComposedComponent => (
    class Lookup extends Component {
      state = {};

      static propTypes = {
        score: PropTypes.object.isRequired
      };

      computeEndpoint = () => {
        const { score } = this.props;

        return `/scores/${ score.id }${ typeof path === 'function' ? path(this.props) : path }`
      }

      componentDidMount() {
        const { score } = this.props;
        const endpoint = this.computeEndpoint()

        get(endpoint, response => {
          const newState = reduce(response, (memo, value, key) => {
            memo[camelCase(key)] = value;
            return memo;
          }, {});

          this.setState(newState);
        })
      }

      render() {
        if (!any(this.state)) {
          return loader;
        }

        return <ComposedComponent {...this.props} {...this.state}/>;
      }
    }
  )
);

export default lookup;
