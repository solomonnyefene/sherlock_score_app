import PropTypes from 'prop-types';
import QueryString from 'query-string';
import React from 'react';
import find from 'lodash/find';
import get from 'lodash/get';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import AccountSettings from 'features/account_settings/containers/account_settings';
import AccountsTable from 'features/accounts/containers/index/accounts_table';
import ActivityTable from 'components/activity_table/containers/activity_table';
import Button from 'components/button_with_icon';
import Card from 'components/card';
import Dropdown from 'components/menu_dropdown';
import Edit from 'features/segments/containers/edit/edit';
import GlobalSearch from 'features/global_search/containers/index';
import Loading from 'components/loading';
import NewContainer from 'features/segments/containers/new/new';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import PlanUpgradeModal from '../../../../components/plan_upgrade_modal';
import SegmentTitle from 'components/segment_title';
import Segmentation from 'features/segmentation/containers';
import SegmentsMenu from 'components/segments_menu';
import ShowFiltersButton from 'components/show_filters_button';
import Stats from 'features/accounts/containers/index/stats';
import TabbedView from 'components/tabbed_view';
import ToggleMenu from 'components/toggle_menu';
import lookup from 'decorators/simple_lookup';
import styles from './index.module.scss';
import { AccountContext } from '../../../../lib/context';
import { BreakdownTable } from 'features/breakdown_table';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import { track } from 'util/track';

const path = ({ scoresStore: { currentScoreId } }) =>
  `/app/scores/${currentScoreId}/accounts-segments`;

const shouldUpdate = (prevProps, props) =>
  prevProps.currentScore.id !== props.currentScore.id;

const stores = {
  activationsStore: 'activationsStore',
  scoresStore: 'scoresStore',
  segmentsStore: 'segmentsStore'
};

@withRouter
@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class Accounts extends React.Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired
  };

  static contextType = AccountContext;

  constructor(props) {
    super(props);

    const showSettings = get(props, 'location.state.configureAccounts', false);

    this.state = {
      loading: false,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings,
      showUpgradeModal: false
    };

    if (
      !this.props.location.search ||
      !QueryString.parse(this.props.location.search).segment
    ) {
      this.props.history.push({
        pathname: `/scores/${this.props.scoresStore.currentScoreId}/accounts`,
        search: `?segment=active`
      });
    }
  }

  componentDidMount() {
    analytics.track('Account overview viewed');
    this.props.activationsStore.activations.loadActivations();
  }

  closeSettings = () => {
    this.setState({ showSettings: false });
  };

  openSettings = () => {
    this.setState({ showSettings: true });
  };

  saveSettings = () => {
    const {
      scoresStore: { currentScore }
    } = this.props;

    this.setState({ showSettings: false }, () => {
      return currentScore.load();
    });
  };

  onShowFiltersClick = () => {
    this.setState(prevState => ({ showFilters: !prevState.showFilters }));
  };

  toggleMenu = () => {
    this.setState(prevState => ({ menuOpen: !prevState.menuOpen }));
  };

  onSelectSegment = id => {
    if (this.resetPagination) {
      this.resetPagination();
    }

    this.setState({
      showCreateSegment: false,
      showFilters: false
    });

    let parsedId = id;
    switch (id) {
      case null:
        parsedId = 'all';
        break;
      case -1:
        parsedId = 'active';
    }

    this.props.history.push({
      pathname: `/scores/${this.props.scoresStore.currentScoreId}/accounts`,
      search: `?segment=${parsedId}`
    });
  };

  onCreateSegment = (id, { name }) => {
    const { showCreateSegment } = this.state;

    track(`Account segment ${showCreateSegment ? 'created' : 'saved'}`, {
      'Segment name': name
    });

    this.setState({
      showFilters: false
    });

    this.onSelectSegment(id);
    this.reloadData();
  };

  onCancelCreateSegment = () => {
    this.setState({ showCreateSegment: false });
  };

  onCancelEditSegment = () => {
    this.setState({ showFilters: false });
  };

  onDeleteSegment = () => {
    const { segmentsStore } = this.props;

    segmentsStore.segments.deleteSegment(this.selectedSegmentId).then(() => {
      track('Account segment deleted');
      this.onSelectSegment(null);
      this.reloadData();
    });
  };

  getSelectedSegmentName = () => {
    const { segments } = this.props.lookup || {};

    if (this.selectedSegmentId === null) {
      return 'All accounts';
    } else if (this.selectedSegmentId === -1) {
      return 'All active accounts';
    } else {
      const segment = find(segments, seg => seg.id === this.selectedSegmentId);
      return segment ? segment.name : '-';
    }
  };

  getActions = () => {
    const { showFilters } = this.state;
    const { lookup: { segments } = {} } = this.props;

    const segment = find(segments, { id: this.selectedSegmentId });
    const isRegularSegment = segment && !segment.default;

    const options = [
      {
        key: 'settings',
        label: 'Settings',
        onPress: this.openSettings
      }
    ];

    if (isRegularSegment) {
      options.unshift({
        key: 'delete',
        label: 'Delete',
        onPress: this.onDeleteSegment
      });
    }

    const actions = [<Dropdown openLeft key="dropdown" options={options} />];

    if (segment) {
      actions.unshift(
        <ShowFiltersButton
          active={showFilters}
          key="show-filters"
          label={showFilters ? 'Close filters' : 'Show filters'}
          onClick={this.onShowFiltersClick}
          standalone
        />
      );
    }

    return actions;
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch product={product} />,
      <ConfigureProfileButton onClick={this.handleEditClick} />
    ];
  };

  handleEditClick = () => {
    const {
      history,
      scoresStore: { currentScoreId }
    } = this.props;

    return history.push(`/scores/${currentScoreId}/edit`);
  };

  handleAccountActivation = () => {
    const {
      history,
      scoresStore: { currentScoreId }
    } = this.props;

    history.push(`/scores/${currentScoreId}/accounts/activation`);
  };

  registerResetFn = fn => {
    this.resetPagination = fn;
  };

  onAddSegment = () => {
    const {
      limits: { segments: { limited } = {} } = { segments: {} }
    } = this.context;

    if (limited) {
      this.setState({ showUpgradeModal: true });
    } else {
      this.setState({
        showCreateSegment: true
      });

      this.props.history.push({
        pathname: `/scores/${this.props.scoresStore.currentScoreId}/accounts`
      });
    }
  };

  get selectedSegmentId() {
    if (!this.props.location.search) {
      return -1;
    }

    const query = QueryString.parse(this.props.location.search);

    if (!query || !query.segment) {
      return -1;
    }

    switch (query.segment) {
      case 'all':
        return null;
      case 'active':
        return -1;
    }

    return parseInt(query.segment);
  }

  reloadData = () => {
    this.setState({ loading: true });

    return this.props.reload().then(() => this.setState({ loading: false }));
  };

  renderContent = () => {
    const { loading, menuOpen, showCreateSegment, showFilters } = this.state;

    const {
      lookup,
      location: { search },
      product,
      scoresStore: { currentScoreId }
    } = this.props;

    if (loading || !lookup) {
      return (
        <div
          css={{
            display: 'flex',
            flex: 1,
            paddingTop: '50px',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Loading />
        </div>
      );
    }

    if (showFilters) {
      return (
        <Edit
          id={`${this.selectedSegmentId}`}
          onCancel={this.onCancelEditSegment}
          onSave={this.onCreateSegment}
          product={product}
          simplified
        />
      );
    }

    if (showCreateSegment) {
      return (
        <NewContainer
          onCancel={this.onCancelCreateSegment}
          onSave={this.onCreateSegment}
          product={product}
          scope="account"
        />
      );
    }

    const { by } = QueryString.parse(search);

    return (
      <>
        <ToggleMenu menuOpen={menuOpen} toggleMenu={this.toggleMenu} />
        <SegmentTitle
          actions={this.getActions()}
          title={this.getSelectedSegmentName()}
        />
        <Stats segment={this.selectedSegmentId} />
        <Card>
          <TabbedView>
            <TabbedView.View tab="accounts" label="Accounts">
              <AccountsTable
                by={by}
                registerResetPaginationFn={this.registerResetFn}
                segment={this.selectedSegmentId}
              />
            </TabbedView.View>
            <TabbedView.View tab="activity" label="Adoption">
              <ActivityTable
                scope="group"
                segmentId={this.selectedSegmentId}
                segments={lookup.segments}
                totalActiveCount={lookup.total_active_groups}
                totalCount={lookup.total_groups}
              />
            </TabbedView.View>
            <TabbedView.View tab="segmentation" label="Segmentation">
              <Segmentation scope="group" segmentId={this.selectedSegmentId} />
            </TabbedView.View>
            <TabbedView.View tab="breakdown" label="Event Breakdown">
              <BreakdownTable
                scope="group"
                scoreId={currentScoreId}
                segmentId={this.selectedSegmentId}
                setLoading={loading => this.setState({ loading })}
              />
            </TabbedView.View>
          </TabbedView>
        </Card>
      </>
    );
  };

  render() {
    const {
      activationsStore,
      lookup: { segments, total_groups, total_active_groups } = {},
      product,
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const { menuOpen, showSettings, showUpgradeModal } = this.state;

    const {
      limits: { segments: { count: segmentLimit } = {} } = { segments: {} }
    } = this.context;

    const needsMapping =
      !product.get('account_id_mapping') ||
      !product.get('account_display_name_mapping');

    const displaySettings = showSettings || needsMapping;

    const headerActions = displaySettings
      ? [<CloseButton onClick={this.closeSettings} />]
      : this.getHeaderActions();

    return (
      <>
        <AccountsHeading
          currentScoreId={currentScoreId}
          headerActions={headerActions}
          name={name}
        />
        {displaySettings ? (
          <Settings onSave={this.saveSettings} {...this.props} />
        ) : (
          <SegmentResults
            activationsStore={activationsStore}
            menuOpen={menuOpen}
            onAddSegment={this.onAddSegment}
            onSelectSegment={this.onSelectSegment}
            renderContent={this.renderContent}
            segments={segments}
            selectedSegmentId={this.selectedSegmentId}
            totalActiveCount={total_active_groups}
            totalCount={total_groups}
          />
        )}
        <PlanUpgradeModal
          open={showUpgradeModal}
          onClose={() => this.setState({ showUpgradeModal: false })}
          title={`Your plan is limited to ${segmentLimit} custom segments`}
        />
      </>
    );
  }
}

const CloseButton = ({ onClick }) => (
  <div css={{ marginRight: 28 }}>
    <Button onClick={onClick} varienty="outline">
      Close
    </Button>
  </div>
);

const SegmentResults = ({
  activationsStore,
  menuOpen,
  onAddSegment,
  onSelectSegment,
  renderContent,
  segments,
  selectedSegmentId,
  totalActiveCount,
  totalCount
}) => {
  const hasActivation = Boolean(
    find(activationsStore.activations.items, item => item.scope === 'account')
  );

  return (
    <div className={styles.container}>
      <div className={menuOpen ? styles.left : styles.closedLeft}>
        <SegmentsMenu
          hasActivation={hasActivation}
          onAdd={onAddSegment}
          onSelectSegment={onSelectSegment}
          scope="accounts"
          segments={segments}
          selectedSegmentId={selectedSegmentId}
          totalActiveCount={totalActiveCount}
          totalCount={totalCount}
        />
      </div>
      <div
        className={`${styles.right} ${
          menuOpen ? styles.openRight : styles.closedRight
        }`}
      >
        {renderContent()}
      </div>
    </div>
  );
};

const AccountsHeading = ({ currentScoreId, headerActions, name }) => (
  <PageHeader
    actions={headerActions}
    scoreId={currentScoreId}
    showNavigation
    title={<PageTitle value={`${name} profile`} />}
  />
);

const Settings = props => (
  <div css={{ padding: 32 }}>
    <AccountSettings {...props} />
  </div>
);

export default Accounts;
