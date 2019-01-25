import React from 'react';
import PropTypes from 'prop-types';

export default class ConfigureAccounts extends React.Component {
  static propTypes = {
    className: PropTypes.string,
  };

  render() {
    // TODO send mapping data to component
    const { className } = this.props;

    return <ConfigureAccounts {...this.props} />;
  }
}
