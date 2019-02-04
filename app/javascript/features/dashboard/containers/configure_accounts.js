import React from 'react';
import PropTypes from 'prop-types';

import ConfigureAccounts from 'features/dashboard/components/configure_accounts';

export default class ConfigureAccountsContainer extends React.Component {
  static propTypes = {
    className: PropTypes.string,
  };

  render() {
    // TODO send mapping data to component
    const { className } = this.props;

    return <ConfigureAccounts {...this.props} />;
  }
}
