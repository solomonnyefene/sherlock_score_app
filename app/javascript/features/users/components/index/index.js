import React, { Fragment } from "react";
import PropTypes from "prop-types";
import find from "lodash/find";
import isFunction from "lodash/isFunction";
import { observer } from "mobx-react";

import Loading from "components/loading";
import SegmentsMenu from "components/segments_menu";
import SegmentTitle from "components/segment_title";
import Card from "components/card";
import TabbedView from "components/tabbed_view";
import Dropdown from "components/menu_dropdown";
import ShowFiltersButton from "components/show_filters_button";
import Stats from "features/users/containers/index/stats";
import UsersTable from "features/users/containers/index/users_table";
import ActivityTable from "components/activity_table/containers/activity_table";
import Segmentation from "features/segmentation/containers"
import NewContainer from "features/segments/containers/new/new";
import Edit from "features/segments/containers/edit/edit";
import GlobalSearch from "features/global_search/containers/index";
import Button from "components/button_with_icon";
import PageTitle from "components/page_title";
import PageHeader from "components/page_header";
import ToggleMenu from "components/toggle_menu";
import { BreakdownTable } from "features/breakdown_table";
import { track } from "util/track";

import styles from "./index.module.scss";

@observer
class Index extends React.Component {
  static propTypes = {
    segments: PropTypes.array,
    selectedSegmentId: PropTypes.number,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    loading: PropTypes.bool,
    onSelectSegment: PropTypes.func,
    onCreateSegment: PropTypes.func,
    onDeleteSegment: PropTypes.func,
    onClickActivationSettings: PropTypes.func,
    hasActivation: PropTypes.bool
  };

  state = {
    showFilters: false,
    showCreateSegment: false,
    hasActivation: false,
    menuOpen: true,
    nameSegment: undefined
  };

  resetState() {
    this.setState({
      showFilters: false,
      showCreateSegment: false,
      nameSegment: undefined
    });
  }

  onChangeName = value => {
    this.setState({
      nameSegment: value
    });
  };

  getActions = () => {
    const { showFilters } = this.state;

    const { selectedSegmentId } = this.props;

    const { segments } = this.props;
    const segment = find(segments, { id: selectedSegmentId });
    const isRegularSegment = segment && !segment.default;

    const actions = [];

    if (segment) {
      actions.push(
        // showFilters && (
        //   <Button
        //     children="Save Segment"
        //     varienty="primary"
        //     key="save-segment"
        //     onClick={}
        //   />
        // ),
        <ShowFiltersButton
          standalone
          key="show-filters"
          label={showFilters ? "Close filters" : "Show filters"}
          active={showFilters}
          onClick={this.onShowFiltersClick}
        />
      );
    }

    if (isRegularSegment) {
      const options = [
        {
          key: "delete",
          label: "Delete",
          onPress: this.props.onDeleteSegment
        }
      ];

      actions.push(<Dropdown openLeft key="dropdown" options={options} />);
    }

    return actions;
  };

  getHeaderActions = () => {
    const { product, onEditClick } = this.props;

    return [
      <GlobalSearch key="users-global-search" product={product} />,
      <Button
        varienty="outline"
        key="users-edit-score"
        onClick={onEditClick}
        className={styles.configureProfile}
      >
        Configure profile
      </Button>
    ];
  };

  getSelectedSegmentName = () => {
    const { segments, selectedSegmentId } = this.props;

    const { nameSegment } = this.state;

    if (selectedSegmentId === null) {
      return "All users";
    } else if (selectedSegmentId === -1) {
      return "All active users";
    } else {
      const segment = find(segments, { id: selectedSegmentId });

      if (typeof nameSegment === "string") {
        return nameSegment;
      }

      return segment ? segment.name : "-";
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
    const { onSelectSegment } = this.props;

    this.setState({
      showCreateSegment: true
    });

    if (isFunction(onSelectSegment)) {
      onSelectSegment(null);
    }
  };

  onCreateSegment = (id, { name }) => {
    const { onCreateSegment } = this.props;
    const { showCreateSegment } = this.state;

    track(`User segment ${showCreateSegment ? "created" : "saved"}`, {
      "Segment name": name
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
        simplified
        id={`${selectedSegmentId}`}
        product={this.props.product}
        onSave={this.onCreateSegment}
        nameSegment={nameSegment}
        onCancel={this.onCancelCreateSegment}
        // titleComponent={
        //   <SegmentTitle
        //     title={this.getSelectedSegmentName()}
        //     isEditable={showFilters}
        //     actions={this.getActions()}
        //     onChangeName={this.onChangeName}
        //   />
        // }
      />
    );
  }

  renderCreateSegment() {
    return (
      <NewContainer
        scope="user"
        product={this.props.product}
        onSave={this.onCreateSegment}
        onCancel={this.onCancelCreateSegment}
      />
    );
  }

  renderContent() {
    const { showFilters, showCreateSegment } = this.state;

    const {
      by,
      loading,
      scoreId,
      segments,
      selectedSegmentId,
      totalActiveCount,
      totalCount
    } = this.props;

    if (loading) {
      return (
        <div className={styles.loadingContainer}>
          <Loading />
        </div>
      );
    }

    if (showFilters) return this.renderEdit();

    if (showCreateSegment) return this.renderCreateSegment();

    return (
      <React.Fragment>
        <ToggleMenu
          toggleMenu={this.toggleMenu}
          menuOpen={this.state.menuOpen}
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
              <Segmentation
                scope="user"
                segmentId={this.selectedSegmentId}
              />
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
      </React.Fragment>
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

    return (
      <Fragment>
        <PageHeader
          actions={this.getHeaderActions()}
          box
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
      </Fragment>
    );
  }
}

export default Index;
