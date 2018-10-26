import React from 'react';
import PropTypes from 'prop-types';

import Stats from 'features/accounts/containers/index/stats';
import Heading from 'components/layout/heading';
import AccountSettings from 'features/account_settings/containers/account_settings';
import Notice from 'components/core/notice';
import Upgrade from 'features/accounts/containers/index/upgrade';
import Card from 'components/card';
import styles from './index.scss';
import TabbedView from 'components/tabbed_view';
import AccountsTable from 'features/accounts/containers/index/accounts_table';

class Accounts extends React.Component {
  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  state = {
    showSettings: false
  };

  componentDidMount () {
    console.log('mount')
    analytics.track('Account overview viewed');
  }

  onSettingsClick = () => this.setState(prevState => ({ showSettings: !prevState.showSettings }))

  onSave = () => {
    this.setState({ showSettings: false })
  }

  render() {
    const { stripe_plan_id } = this.context.subscription;

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    const { showSettings } = this.state;
    const { product } = this.props;
    const needsMapping = !product.get('account_id_mapping') || !product.get('account_display_name_mapping');

    const heading = (
      <Heading>
        Accounts
        <div className={styles.settingsContainer}>
          <a
            className={styles.settingsBtn}
            onClick={this.onSettingsClick}>
            Settings
          </a>
        </div>
      </Heading>
    );

    if (showSettings || needsMapping) {
      return (
        <div>
          {heading}
          <div className={ styles.content }>
            <Notice ref={notice => this._notice = notice} />
            <AccountSettings
              notice={this._notice}
              onSave={this.onSave}
              {...this.props}
            />
          </div>
        </div>
      );
    }

    return (
      <div>
        {heading}
        <div>
          <Stats />
        </div>

        <Card className={styles.tableCard}>
          <TabbedView>
            <TabbedView.View tab="accounts" label="Accounts">
              <AccountsTable />
            </TabbedView.View>
            <TabbedView.View tab="activity" label="Activity Breakdown" hidden />
          </TabbedView>
        </Card>

      </div>
    )
  }
}

export default Accounts;
