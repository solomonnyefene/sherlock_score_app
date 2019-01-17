import React, { Component } from 'react';
import PropTypes from 'prop-types';

class ConnectSegmentButton extends Component {
  static propTypes = {
    apiKey: PropTypes.string.isRequired,
    redirectUrl: PropTypes.string,
  };

  static defaultProps = {
    redirectUrl: `${process.env.APP_ROOT}/connect-segment-success`,
  };

  componentDidMount() {
    const script = document.createElement('script');

    script.src = '//static.segment.com/enable-button/v1/index.js';
    script.async = true;

    document.body.appendChild(script);
  }

  render () {
    const {
      apiKey,
      redirectUrl,
    } = this.props;

    const settings = { apiKey };

    return (
      <div
        className="segment-enable-button"
        data-size="large"
        data-integration="sherlock"
        data-settings={JSON.stringify(settings)}
        data-redirect-url={redirectUrl}
      />
    );
  }
}

export default ConnectSegmentButton;
