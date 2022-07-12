import React from 'react';
import find from 'lodash/find';
import isFunction from 'lodash/isFunction';
import { observer } from 'mobx-react';

import ActivityTable from '../../../../components/activity_table/containers/activity_table';
import Card from '../../../../components/card';
import Dialog from '../../../../components/dialog';
import Dropdown from '../../../../components/menu_dropdown';
import Edit from '../../../segments/containers/edit/edit';
import GlobalSearch from '../../../global_search/containers/index';
import Loading from '../../../../components/loading';
import NewContainer from '../../../segments/containers/new/new';
import PageHeader from '../../../../components/page_header';
import PageTitle from '../../../../components/page_title';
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

import styles from './index.module.scss';

export class Index extends React.Component {
  state = {
    hasActivation: false,
    menuOpen: true,
    nameSegment: undefined,
    showCreateSegment: false,
    showFilters: false,
    showUpgradeModal: false,
    segmentToDelete: false,
    isDeletedSegment: false
  };

  resetState() {
    this.setState({
      nameSegment: undefined,
      showCreateSegment: false,
      showFilters: false,
      segmentToDelete: false,
    });
  }

  onChangeName = (value) => {
    this.setState({
      nameSegment: value,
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
          onPress: this.handleSegmentDelete,
        },
      ];

      actions.push(<Dropdown openLeft key="dropdown" options={options} />);
    }

    return actions;
  };

  getHeaderActions = () => {
    const { product } = this.props;

    return [
      <GlobalSearch key="users-global-search" product={product} />,
      <ConfigureProfileButton />,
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

  onSelectSegment = (id) => {
    const { onSelectSegment } = this.props;

    this.resetState();

    if (isFunction(onSelectSegment)) {
      onSelectSegment(id);
    }
  };

  onAddSegment = () => {
    const { onSelectSegment, segments } = this.props;

    this.setState({
      showCreateSegment: true,
    });

    if (isFunction(onSelectSegment)) {
      onSelectSegment(null);
    }
  };

  onCreateSegment = (id, { name }) => {
    const { onCreateSegment } = this.props;
    const { showCreateSegment } = this.state;

    track(`User segment ${showCreateSegment ? 'created' : 'saved'}`, {
      'Segment name': name,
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
    this.setState((prevState) => ({ showFilters: !prevState.showFilters }));
  };

  toggleMenu = () => {
    this.setState((prevState) => ({ menuOpen: !prevState.menuOpen }));
  };

  handleSegmentDelete = (id) => {
    const { selectedSegmentId } = this.props;
    const idToDelete = id || selectedSegmentId;

    this.setState({ segmentToDelete: idToDelete });
  };

  renderEdit() {
    const { selectedSegmentId } = this.props;

    const { nameSegment } = this.state;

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
    const { segmentToDelete, showFilters, showCreateSegment } = this.state;

    const {
      by,
      scoreId,
      segments,
      selectedSegmentId,
      totalActiveCount,
      totalCount,
      onDeleteSegment,
      isDeletedSegment
    } = this.props;

    if (isNaN(totalActiveCount) || isNaN(totalCount)) {
      return (
        <div className="loading-container">
          <Loading />
        </div>
      );
    }

    if (showFilters) return this.renderEdit();

    if (showCreateSegment) return this.renderCreateSegment();

    return (
      <>
        <Dialog
          title="Confirm"
          message="You sure you want to delete this segment?"
          opened={segmentToDelete}
          onConfirm={() => {
            onDeleteSegment(segmentToDelete);
            this.setState({ segmentToDelete: false });
          }}
          onClose={() => {
            this.setState({ segmentToDelete: false });
          }}
        />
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
      totalCount,
      isDeletedSegment
    } = this.props;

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
            <div className="segments-left-wrap" >
              <SegmentsMenu
                hasActivation={hasActivation}
                onAdd={this.onAddSegment}
                onDelete={this.handleSegmentDelete}
                onSelectSegment={this.onSelectSegment}
                scope="users"
                segments={segments}
                scoreId={scoreId}
                selectedSegmentId={selectedSegmentId}
                totalActiveCount={totalActiveCount}
                totalCount={totalCount}
                isDeletedSegment={isDeletedSegment}
              />
            </div>
          </div>
          <div
            className={`${styles.right} ${
              this.state.menuOpen ? styles.openRight : styles.closedRight
            }`}
          >
            {this.renderContent()}
          </div>
        </div>
      </>
    );
  }
}

export default observer(Index);
