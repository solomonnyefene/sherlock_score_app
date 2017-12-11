import PropTypes from 'prop-types';
import React, { Component } from 'react';

const withLinkTo = Component => class extends Component {
  static contextTypes = {
    app: PropTypes.object
  };

  render () {
    const { app } = this.context;
    const { route, params } = this.props;
    let { href } = this.props;

    if (!href && app && route) {
      href = app.linkTo(route, params);
    }

    return <Component href={href} {...this.props} {...this.state} />;
  }
};

export default withLinkTo;
