import React from 'react';
import PropTypes from 'prop-types';
import find from 'lodash/find';

import Heading from 'components/layout/heading';
import SegmentsMenu from 'components/segments_menu';
import SegmentTitle from 'components/segment_title';
import Stats from 'features/users/containers/index/stats';
import Card from 'components/card';
import TabbedView from 'components/tabbed_view';
import UsersTable from 'features/users/containers/index/users_table';
import ActivityTable from 'features/users/containers/index/activity_table';

import styles from './index.scss';

class Index extends React.Component {
  static propTypes = {
    segments: PropTypes.array,
    selectedSegmentId: PropTypes.number,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  };

  getOptions = (isDefaultSegment) => {
    return isDefaultSegment
    ? [
        {
          key: 'delete',
          label: 'Delete',
          onPress: this.onDeleteSegment,
        },
      ]
     : null;
  };

  getActions = () => {
    const {
      showFilters,
      selectedSegmentId,
    } = this.state;

    const { segments } = this.props.lookup || {};
    let isDefaultSegment = true;

    if (segments) {
      const segment = find(segments, { id: selectedSegmentId });
      isDefaultSegment = selectedSegmentId === null || segment && segment.default;
    }
    
    const options = this.getOptions(isDefaultSegment);
    const actions = [];

    if (!isDefaultSegment) {
      actions.push(
        <ShowFiltersButton
          standalone
          key='show-filters'
          label='Show Filters'
          active={showFilters}
          onClick={this.onShowFiltersClick}
        />,
      );
    }

    if (options) {
      actions.push(
        <Dropdown
          openLeft
          key='dropdown'
          options={options}
        />,
      );
    }

    return actions;
  };

  getSelectedSegmentName = () => {
    const {
      segments,
      selectedSegmentId,
    } = this.props;

    if (selectedSegmentId === null) {
      return 'All users';
    } else {
      const segment = find(segments, { id: selectedSegmentId });
      return segment ? segment.name : '-';
    }
  };

  render() {
    const {
      total,
      segments,
      selectedSegmentId,
      onSelectSegment,
    } = this.props;    

    return (
      <div>
        <Heading>
          Users
        </Heading>
        <div className={styles.container}>
          <div className={styles.left}>
            <SegmentsMenu
              scope="users"
              totalCount={total}
              segments={segments}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={onSelectSegment}
              // onAdd={() => this.setState({ redirectToCreateSegment: true })}
            />
          </div>
          <div className={styles.right}>
            <SegmentTitle title={this.getSelectedSegmentName()} />
            <Stats segment={selectedSegmentId} />
            <Card className={styles.tableCard}>
              <TabbedView>
                <TabbedView.View tab="users" label="Users">
                  <UsersTable segment={selectedSegmentId} />
                </TabbedView.View>
                <TabbedView.View tab="activity" label="Activity Breakdown">
                  <ActivityTable segment={selectedSegmentId} />
                </TabbedView.View>
              </TabbedView>
            </Card>
          </div>
        </div>
      </div>
    )
  }
}

export default Index;
