import PropTypes from 'prop-types';
import React, { Component } from 'react';
import withQueries from './with_queries';

const withDynamicQuery = MyComponent => class extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired
  };

  render () {
    const { name } = this.props;
    const WrappedComponent = withQueries([
      { name, properties: ['progress', 'message', 'status', 'results'] }
    ])(MyComponent);

    return <WrappedComponent {...this.props} />;
  }
};

export default withDynamicQuery;
