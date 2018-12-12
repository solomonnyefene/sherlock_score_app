import React from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import get from 'lodash/get';
import find from 'lodash/find';
import { injectStores } from 'lib/stores';

import Stats from 'features/accounts/containers/index/stats';
import Heading from 'components/layout/heading';
import AccountSettings from 'features/account_settings/containers/account_settings';
import Notice from 'components/core/notice';
import Upgrade from 'features/accounts/containers/index/upgrade';
import Card from 'components/card';
import styles from './index.scss';
import TabbedView from 'components/tabbed_view';
import AccountsTable from 'features/accounts/containers/index/accounts_table';
import ActivityTable from 'features/accounts/containers/index/activity_table';
import SegmentsMenu from 'components/segments_menu';
import lookup from 'decorators/simple_lookup';
import SegmentTitle from 'components/segment_title';
import Dropdown from 'components/menu_dropdown';
import ShowFiltersButton from 'components/show_filters_button';
import NewContainer from 'features/segments/containers/new/new';
import Edit from 'features/segments/containers/edit/edit';
import { track } from 'util/track';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/accounts-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

const stores = {
  segmentsStore: 'segmentsStore',
};

@withRouter
@injectStores(stores)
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
    
  };

  constructor (props) {
    super(props);

    const selectedSegmentId = get(props, 'location.state.selectedSegmentId', -1);

    this.state = {
      selectedSegmentId,
      showFilters: false,
      showSettings: false,
      showCreateSegment: false,
    };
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

  onSelectSegment = id => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      selectedSegmentId: id,
      showFilters: false,
      showCreateSegment: false,
    })
  };

  onSaveSettings = () => {
    this.setState({ showSettings: false })
  };

  onCreateSegment = id => {
    const { showCreateSegment } = this.state;

    track(`Account segment ${showCreateSegment ? 'created' : 'saved'}`, {
      'Segment name': name
    });

    this.setState({
      showFilters: false,
    });

    this.onSelectSegment(id);
    this.props.reload();
  };

  onCancelCreateSegment = () => {
    this.setState({ showCreateSegment: false })
  };

  onDeleteSegment = () => {
    const { selectedSegmentId } = this.state;
    const { segmentsStore } = this.props;

    segmentsStore.segments.deleteSegment(selectedSegmentId).then(() => {
      track('Account segment deleted');
      this.onSelectSegment(null);
      this.props.reload();
    });
  };

  getSelectedSegmentName = () => {
    const { selectedSegmentId } = this.state;
    const { segments } = this.props.lookup || {};

    if (selectedSegmentId === null) {
      return 'All accounts';
    } else if (selectedSegmentId === -1) {
      return 'All active accounts'
    } else {
      const segment = find(segments, seg => seg.id === selectedSegmentId);
      return segment ? segment.name : '-';
    }
  };

  getActions = () => {
    const {
      showFilters,
      selectedSegmentId,
    } = this.state;

    const { segments } = this.props.lookup || {};
    const segment = find(segments, { id: selectedSegmentId });
    const isRegularSegment = segment && !segment.default;
    
    const options = [
      {
        key: 'settings',
        label: 'Settings',
        onPress: this.onSettingsClick,
      },
    ];

    if (isRegularSegment) {
      options.unshift(
        {
          key: 'delete',
          label: 'Delete',
          onPress: this.onDeleteSegment,
        }
      );
    }

    const actions = [
      <Dropdown
        openLeft
        key='dropdown'
        options={options}
      />,
    ];

    if (segment) {
      actions.unshift(
        <ShowFiltersButton
          standalone
          key='show-filters'
          label={showFilters ? 'Close filters' : 'Show filters'}
          active={showFilters}
          onClick={this.onShowFiltersClick}
        />
      );
    }

    return actions;
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  renderContent() {
    const {
      showFilters,
      showCreateSegment,
      selectedSegmentId,
    } = this.state;

    const {
      segments,
      total_groups,
      total_active_groups,
    } = this.props.lookup || {};

    if (showFilters) {
      return (
        <Edit
          simplified
          id={`${selectedSegmentId}`}
          product={this.props.product}
          onSave={this.onCreateSegment}
          titleComponent={
            <SegmentTitle
              title={this.getSelectedSegmentName()}
              actions={this.getActions()}
            />
          }
        />
      );
    }

    if (showCreateSegment) {
      return (
        <NewContainer
          scope='account'
          product={this.props.product}
          onSave={this.onCreateSegment}
          onCancel={this.onCancelCreateSegment}
        />
      );
    }

    const segment = find(segments, { id: selectedSegmentId });

    return (
      <React.Fragment>
        <SegmentTitle
          title={this.getSelectedSegmentName()}
          actions={this.getActions()}
        />
        <Stats segment={selectedSegmentId} />
        <Card className={styles.tableCard}>
          <TabbedView>
            <TabbedView.View tab="accounts" label="Accounts">
              <AccountsTable
                segment={selectedSegmentId}
                registerResetPaginationFn={this.registerResetFn}
              />
            </TabbedView.View>
            <TabbedView.View tab="activity" label="Activity Breakdown">
              <ActivityTable
                segment={segment}
                segments={segments}
                segmentId={selectedSegmentId}
                totalGroups={total_groups}
                totalActiveGroups={total_active_groups}
              />
            </TabbedView.View>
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
    const { segments, total_groups, total_active_groups } = this.props.lookup || {};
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
              onSave={this.onSaveSettings}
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
              totalCount={total_groups}
              totalActiveCount={total_active_groups}
              onAdd={() => this.setState({
                showCreateSegment: true,
                selectedSegmentId: null,
              })}
            />
          </div>
          <div className={styles.right}>
            {this.renderContent()}
          </div>
        </div>
      </div>
    )
  }
}

export default Accounts;
