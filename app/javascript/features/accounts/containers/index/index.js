import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import find from 'lodash/find';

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
import SegmentTitle from 'components/segment_title';
import Dropdown from 'components/menu_dropdown';
import ActivityTable from 'features/accounts/containers/index/activity_table';
import ShowFiltersButton from 'components/show_filters_button';
import NewSegment from 'components/new_segment';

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
    showFilters: false,
    showSettings: false,
    showCreateSegment: false,
    selectedSegmentId: null,
    redirectToCreateSegment: false
  };

  componentDidMount () {
    analytics.track('Account overview viewed');
  }

  onSettingsClick = () => {
    this.setState(prevState => ({ showSettings: !prevState.showSettings }));
  };

  onShowFiltersClick = () => {
    this.setState(prevState => ({ showFilters: !prevState.showFilters }))
  };

  onSelectSegment = (id) => {
    this.setState({ selectedSegmentId: id })
  };

  onSave = () => {
    this.setState({ showSettings: false })
  };

  onCancelCreateSegment = () => {
    this.setState({ showCreateSegment: false })
  };

  getSelectedSegmentName = () => {
    const { selectedSegmentId } = this.state;
    const { segments } = this.props.lookup || {};

    if (selectedSegmentId === null) {
      return 'All accounts';
    } else {
      const segment = find(segments, seg => seg.id === selectedSegmentId);
      return segment ? segment.name : '-';
    }
  };

<<<<<<< HEAD
  render() {
    if (this.state.redirectToCreateSegment) {
      const { currentScoreId } = this.props.scoresStore;
      return (
        <Redirect to={{
          pathname: `/scores/${currentScoreId}/segments/new`,
          state: { scope: 'account' }
        }} />
      );
=======
  renderContent() {
    const {
      showFilters,
      showCreateSegment,
      selectedSegmentId,
    } = this.state;

    if (showCreateSegment) {
      return <NewSegment
        scope='account'
        product={this.props.product}
        onCancel={this.onCancelCreateSegment}
      />;
>>>>>>> Adding partial for new segment
    }

    return (
      <React.Fragment>
        <SegmentTitle
          title={this.getSelectedSegmentName()}
          actions={[
            <ShowFiltersButton
              standalone
              key='show-filters'
              label='Show Filters'
              active={showFilters}
              onClick={this.onShowFiltersClick}
            />,
            <Dropdown
              openLeft
              key='dropdown'
              options={[
                {
                  key: 'edit',
                  label: 'Edit',
                  onPress: () => {},
                },
                {
                  key: 'exclude',
                  label: 'Exclude',
                  onPress: () => {},
                },
                {
                  key: 'settings',
                  label: 'Settings',
                  onPress: this.onSettingsClick,
                },
              ]}
            />
          ]}
        />
        <Stats segment={selectedSegmentId} />
        <Card className={styles.tableCard}>
          <TabbedView>
            <TabbedView.View tab="accounts" label="Accounts">
              <AccountsTable segment={selectedSegmentId} />
            </TabbedView.View>
            <TabbedView.View
              tab="activity"
              label="Activity Breakdown"
              hidden
            />
          </TabbedView>
        </Card>
      </React.Fragment>
    );
  }

  render() {
    const plan = this.context.subscription.stripe_plan_id;

    // Trial users will get hit with the pay wall
    // so we don't worry about them.
    if (plan === 'watson_monthly' || plan === 'watson_annual') {
      return <Upgrade />;
    }

    const { product } = this.props;
<<<<<<< HEAD
    const needsMapping = !product.get('account_id_mapping')
      || !product.get('account_display_name_mapping');
    
=======
>>>>>>> Adding partial for new segment
    const { segments, total } = this.props.lookup || {};
    const {
      showSettings,
      selectedSegmentId,
    } = this.state;

    const needsMapping = !product.get('account_id_mapping') || !product.get('account_display_name_mapping');
    const heading = (
      <Heading>
        Accounts
        {(showSettings || needsMapping) &&
          <div className={styles.settingsContainer}>
            <a
              className={styles.settingsBtn}
              onClick={this.onSettingsClick}
            >
              Close
            </a>
          </div>
        }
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
          <div className={styles.left}>
            <SegmentsMenu
              scope="accounts"
              segments={segments}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={this.onSelectSegment}
              totalCount={total}
              onAdd={() => this.setState({ showCreateSegment: true })}
            />
          </div>
          <div className={styles.right}>
<<<<<<< HEAD
            <SegmentTitle
              title={this.getSelectedSegmentName()}
              actions={[
                <ShowFiltersButton
                  standalone
                  label='Show Filters'
                  active={showFilters}
                  onClick={this.onShowFiltersClick}
                />,
                <Dropdown
                  openLeft
                  key='dropdown'
                  options={[
                    {
                      key: 'edit',
                      label: 'Edit',
                      onPress: () => {},
                    },
                    {
                      key: 'exclude',
                      label: 'Exclude',
                      onPress: () => {},
                    },
                    {
                      key: 'settings',
                      label: 'Settings',
                      onPress: this.onSettingsClick,
                    },
                  ]}
                />
              ]}
            />
            <Stats segment={selectedSegmentId} />
            <Card className={styles.tableCard}>
              <TabbedView>
                <TabbedView.View tab="accounts" label="Accounts">
                  <AccountsTable segment={selectedSegmentId} />
                </TabbedView.View>
                <TabbedView.View tab="activity" label="Activity Breakdown">
                  <ActivityTable segment={selectedSegmentId} />
                </TabbedView.View>
              </TabbedView>
            </Card>
=======
            {this.renderContent()}
>>>>>>> Adding partial for new segment
          </div>
        </div>
      </div>
    )
  }
}

export default Accounts;
