import React from 'react';
import find from 'lodash/find';
import isFunction from 'lodash/isFunction';
import { observer } from 'mobx-react';

import ActivityTable from '../../../../components/activity_table/containers/activity_table';
import Card from '../../../../components/card';
import Dropdown from '../../../../components/menu_dropdown';
import Edit from '../../../segments/containers/edit/edit';
import GlobalSearch from '../../../global_search/containers/index';
import Loading from '../../../../components/loading';
import NewContainer from '../../../segments/containers/new/new';
import PageHeader from '../../../../components/page_header';
import PageTitle from '../../../../components/page_title';
import PlanUpgradeModal from '../../../../components/plan_upgrade_modal';
import SegmentTitle from '../../../../components/segment_title';
import Segmentation from '../../../segmentation/containers';
import SegmentsMenu from '../../../../components/segments_menu';
import ShowFiltersButton from '../../../../components/show_filters_button';
import Stats from '../../../users/containers/index/stats';
import TabbedView from '../../../../components/tabbed_view';
import ToggleMenu from '../../../../components/toggle_menu';
import UsersTable from '../../../users/containers/index/users_table';
import { BreakdownTable } from '../../../breakdown_table';
import { ConfigureProfileButton } from '../../../../components/configure_profile_button';
import { track } from '../../../../util/track';
import { AccountContext } from '../../../../lib/context';

import styles from './index.module.scss';

export class Index extends React.Component {
  static contextType = AccountContext;

  state = {
    hasActivation: false,
    menuOpen: true,
    nameSegment: undefined,
    showCreateSegment: false,
    showFilters: false,
    showUpgradeModal: false
  };

  resetState() {
    this.setState({
      nameSegment: undefined,
      showCreateSegment: false,
      showFilters: false
    });
  }

  onChangeName = value => {
    this.setState({
      nameSegment: value
    });
  };

  getActions = () => {
    const { showFilters } = this.state;
    const { segments, selectedSegmentId } = this.props;

    const segment = find(segments, { id: selectedSegmentId });
    const isRegularSegment = segment && !segment.default;

    const actions = [];

    if (segment) {
      actions.push(
        <ShowFiltersButton
          active={showFilters}
          key="show-filters"
          label={showFilters ? 'Close filters' : 'Show filters'}
          onClick={this.onShowFiltersClick}
          standalone
        />
      );
    }

    if (isRegularSegment) {
      const options = [
        {
          key: 'delete',
          label: 'Delete',
          onPress: this.props.onDeleteSegment
        }
      ];

      actions.push(<Dropdown openLeft key="dropdown" options={options} />);
    }

    return actions;
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch key="users-global-search" product={product} />,
      <ConfigureProfileButton />
    ];
  };

  getSelectedSegmentName = () => {
    const { segments, selectedSegmentId } = this.props;
    const { nameSegment } = this.state;

    if (selectedSegmentId === null) {
      return 'All users';
    } else if (selectedSegmentId === -1) {
      return 'All active users';
    } else {
      const segment = find(segments, { id: selectedSegmentId });

      if (typeof nameSegment === 'string') {
        return nameSegment;
      }

      return segment ? segment.name : '-';
    }
  };

  onSelectSegment = id => {
    const { onSelectSegment } = this.props;

    this.resetState();

    if (isFunction(onSelectSegment)) {
      onSelectSegment(id);
    }
  };

  onAddSegment = () => {
    const { onSelectSegment, segments } = this.props;
    const { limits: { segments: segmentLimit } = {} } = this.context;

    const customSegments = segments.filter(segment => !segment.default);
    if (customSegments.length >= segmentLimit) {
      this.setState({ showUpgradeModal: true });
    } else {
      this.setState({
        showCreateSegment: true
      });

      if (isFunction(onSelectSegment)) {
        onSelectSegment(null);
      }
    }
  };

  onCreateSegment = (id, { name }) => {
    const { onCreateSegment } = this.props;
    const { showCreateSegment } = this.state;

    track(`User segment ${showCreateSegment ? 'created' : 'saved'}`, {
      'Segment name': name
    });

    this.resetState();

    if (isFunction(onCreateSegment)) {
      onCreateSegment(id);
    }
  };

  onCancelCreateSegment = () => {
    this.resetState();
  };

  onShowFiltersClick = () => {
    this.setState(prevState => ({ showFilters: !prevState.showFilters }));
  };

  toggleMenu = () => {
    this.setState(prevState => ({ menuOpen: !prevState.menuOpen }));
  };

  renderEdit() {
    const { selectedSegmentId } = this.props;

    const { showFilters, nameSegment } = this.state;

    return (
      <Edit
        id={`${selectedSegmentId}`}
        nameSegment={nameSegment}
        onCancel={this.onCancelCreateSegment}
        onSave={this.onCreateSegment}
        product={this.props.product}
        simplified
      />
    );
  }

  renderCreateSegment() {
    return (
      <NewContainer
        onCancel={this.onCancelCreateSegment}
        onSave={this.onCreateSegment}
        product={this.props.product}
        scope="user"
      />
    );
  }

  renderContent() {
    const { showFilters, showCreateSegment } = this.state;

    const {
      by,
      scoreId,
      segments,
      selectedSegmentId,
      totalActiveCount,
      totalCount
    } = this.props;

    if (!totalActiveCount || !totalCount) {
      return (
        <div className={styles.loadingContainer}>
          <Loading />
        </div>
      );
    }

    if (showFilters) return this.renderEdit();

    if (showCreateSegment) return this.renderCreateSegment();

    return (
      <>
        <ToggleMenu
          menuOpen={this.state.menuOpen}
          toggleMenu={this.toggleMenu}
        />
        <SegmentTitle
          title={this.getSelectedSegmentName()}
          actions={this.getActions()}
        />
        <Stats segment={selectedSegmentId} />
        <Card className={styles.tableCard}>
          <TabbedView>
            <TabbedView.View tab="users" label="Users">
              <UsersTable segment={selectedSegmentId} by={by} />
            </TabbedView.View>
            <TabbedView.View tab="activity" label="Adoption">
              <ActivityTable
                scope="user"
                segmentId={selectedSegmentId}
                segments={segments}
                totalActiveCount={totalActiveCount}
                totalCount={totalCount}
              />
            </TabbedView.View>
            <TabbedView.View tab="segmentation" label="Segmentation">
              <Segmentation scope="user" segmentId={selectedSegmentId} />
            </TabbedView.View>
            <TabbedView.View tab="breakdown" label="Event Breakdown">
              <BreakdownTable
                scope="user"
                scoreId={scoreId}
                segmentId={selectedSegmentId}
              />
            </TabbedView.View>
          </TabbedView>
        </Card>
      </>
    );
  }

  render() {
    const {
      hasActivation,
      scoreId,
      scoreName,
      segments,
      selectedSegmentId,
      totalActiveCount,
      totalCount
    } = this.props;
    const { showUpgradeModal } = this.state;
    const { limits } = this.context;
    const segmentLimit = limits && limits.segments;

    return (
      <>
        <PageHeader
          actions={this.getHeaderActions()}
          scoreId={scoreId}
          showNavigation
          title={<PageTitle value={`${scoreName} profile`} />}
        />
        <div className={styles.container}>
          <div
            className={this.state.menuOpen ? styles.left : styles.closedLeft}
          >
            <SegmentsMenu
              hasActivation={hasActivation}
              onAdd={this.onAddSegment}
              onSelectSegment={this.onSelectSegment}
              scope="users"
              segments={segments}
              selectedSegmentId={selectedSegmentId}
              totalActiveCount={totalActiveCount}
              totalCount={totalCount}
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
        {segmentLimit && (
          <PlanUpgradeModal
            open={showUpgradeModal}
            onClose={() => this.setState({ showUpgradeModal: false })}
            title={`Your plan is limited to ${segmentLimit} custom segments`}
          />
        )}
      </>
    );
  }
}

export default observer(Index);
