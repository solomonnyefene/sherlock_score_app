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
import SegmentTitle from 'components/segment_title';
import Segmentation from 'features/segmentation/containers';
import SegmentsMenu from 'components/segments_menu';
import ShowFiltersButton from 'components/show_filters_button';
import Stats from 'features/accounts/containers/index/stats';
import TabbedView from 'components/tabbed_view';
import ToggleMenu from 'components/toggle_menu';
import lookup from 'decorators/simple_lookup';
import styles from './index.module.scss';
import { BreakdownTable } from 'features/breakdown_table';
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

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      stripe_plan_id: PropTypes.string,
      trial_end: PropTypes.string
    }).isRequired
  };

  constructor(props) {
    super(props);

    const showSettings = get(props, 'location.state.configureAccounts', false);

    this.state = {
      loading: false,
      menuOpen: true,
      showCreateSegment: false,
      showFilters: false,
      showSettings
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
    const { segments } = this.props.lookup || {};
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
      <GlobalSearch key="accounts-global-search" product={product} />,
      <Button
        className={styles.configureProfile}
        key="accounts-edit-score"
        onClick={this.handleEditClick}
        varienty="outline"
      >
        Configure profile
      </Button>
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
    this.setState({
      showCreateSegment: true
    });

    this.props.history.push({
      pathname: `/scores/${this.props.scoresStore.currentScoreId}/accounts`
    });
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

  renderContent() {
    const { loading, showFilters, showCreateSegment } = this.state;

    const { segments, total_groups, total_active_groups } =
      this.props.lookup || {};

    if (loading) {
      return (
        <div className={styles.loadingContainer}>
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
          product={this.props.product}
          simplified
        />
      );
    }

    if (showCreateSegment) {
      return (
        <NewContainer
          onCancel={this.onCancelCreateSegment}
          onSave={this.onCreateSegment}
          product={this.props.product}
          scope="account"
        />
      );
    }

    const { by } = QueryString.parse(this.props.location.search);

    return (
      <React.Fragment>
        <ToggleMenu
          menuOpen={this.state.menuOpen}
          toggleMenu={this.toggleMenu}
        />
        <SegmentTitle
          actions={this.getActions()}
          title={this.getSelectedSegmentName()}
        />
        <Stats segment={this.selectedSegmentId} />
        <Card className={styles.tableCard}>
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
                segments={segments}
                totalActiveCount={total_active_groups}
                totalCount={total_groups}
              />
            </TabbedView.View>
            <TabbedView.View tab="segmentation" label="Segmentation">
              <Segmentation scope="group" segmentId={this.selectedSegmentId} />
            </TabbedView.View>
            <TabbedView.View tab="breakdown" label="Event Breakdown">
              <BreakdownTable
                scope="group"
                scoreId={this.props.scoresStore.currentScoreId}
                segmentId={this.selectedSegmentId}
              />
            </TabbedView.View>
          </TabbedView>
        </Card>
      </React.Fragment>
    );
  }

  render() {
    const { showSettings } = this.state;
    const {
      activationsStore,
      lookup: { segments, total_groups, total_active_groups } = {},
      product,
      scoresStore: {
        currentScoreId,
        currentScore: { name }
      }
    } = this.props;

    const needsMapping =
      !product.get('account_id_mapping') ||
      !product.get('account_display_name_mapping');

    const hasActivation = Boolean(
      find(activationsStore.activations.items, item => item.scope === 'account')
    );

    const headerActions =
      showSettings || needsMapping
        ? [
            <div className={styles.settingsContainer}>
              <a className={styles.settingsBtn} onClick={this.closeSettings}>
                Close
              </a>
            </div>
          ]
        : this.getHeaderActions();

    const heading = (
      <PageHeader
        actions={headerActions}
        box
        scoreId={currentScoreId}
        showNavigation
        title={<PageTitle value={`${name} profile`} />}
      />
    );

    if (showSettings || needsMapping) {
      return (
        <div>
          {heading}
          <div className={styles.content}>
            <AccountSettings onSave={this.saveSettings} {...this.props} />
          </div>
        </div>
      );
    }

    return (
      <div>
        {heading}
        <div className={styles.container}>
          <div
            className={this.state.menuOpen ? styles.left : styles.closedLeft}
          >
            <SegmentsMenu
              hasActivation={hasActivation}
              onAdd={this.onAddSegment}
              onSelectSegment={this.onSelectSegment}
              scope="accounts"
              segments={segments}
              selectedSegmentId={this.selectedSegmentId}
              totalActiveCount={total_active_groups}
              totalCount={total_groups}
            />
          </div>
          <div
            className={`${styles.right} ${
              this.state.menuOpen ? styles.openRight : styles.closedRight
            }`}
          >
            {this.renderContent()}
          </div>
        </div>
      </div>
    );
  }
}

export default Accounts;
