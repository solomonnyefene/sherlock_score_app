import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';

import Stats from 'features/accounts/containers/index/stats';
import Heading from 'components/layout/heading';
import AccountSettings from 'features/account_settings/containers/account_settings';
import Notice from 'components/core/notice';
import Upgrade from 'features/accounts/containers/index/upgrade';
import Card from 'components/card';
import styles from './index.scss';
import TabbedView from 'components/tabbed_view';
import AccountsTable from 'features/accounts/containers/index/accounts_table';
import SegmentsMenu from 'components/segments_menu';
import lookup from 'decorators/simple_lookup';

const segments = [
  {
    id: 1,
    name: 'Ready for expansion',
    count: 49,
    default: false,
  },
  {
    id: 2,
    name: 'Needs help',
    count: 32,
    default: true,
  },
  {
    id: 3,
    name: 'Red Hot',
    count: 27,
    default: false,
  },
  {
    id: 4,
    name: 'Does not need help',
    count: 32,
    default: true,
  },
  {
    id: 5,
    name: 'Ice Cold',
    count: 27,
    default: true,
  },
];

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class Accounts extends React.Component {
  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  };

  state = {
    showSettings: false,
    selectedSegmentId: 0
  };

  componentDidMount () {
    analytics.track('Account overview viewed');
  }

  onSettingsClick = () => {
    this.setState(prevState => ({ showSettings: !prevState.showSettings }))
  };

  onSelectSegment = (id) => {
    this.setState({ selectedSegmentId: id })
  };

  onSave = () => {
    this.setState({ showSettings: false })
  };

  render() {
    console.log(this.props.lookup)
    const plan = this.context.subscription.stripe_plan_id;

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (plan === 'watson_monthly' || plan === 'watson_annual') {
      return <Upgrade />;
    }

    const { showSettings, selectedSegmentId } = this.state;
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
        <div className={styles.container}>
          <div className={styles.leftSide}>
            <SegmentsMenu
              scope="accounts"
              segments={segments}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={this.onSelectSegment}
              totalCount={49}
            />
          </div>
          <div className={styles.rightSide}>
            <Stats />
            <Card className={styles.tableCard}>
              <TabbedView>
                <TabbedView.View tab="accounts" label="Accounts">
                  <AccountsTable />
                </TabbedView.View>
                <TabbedView.View
                  tab="activity"
                  label="Activity Breakdown"
                  hidden
                />
              </TabbedView>
            </Card>
          </div>
        </div>
      </div>
    )
  }
}

export default Accounts;
