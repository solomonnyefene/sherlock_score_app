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
    scope: PropTypes.oneOf(['users', 'accounts']).isRequired,
    segments: PropTypes.array,
    selectedSegmentId: PropTypes.number,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  };

  getSelectedSegmentName = () => {
    const {
      scope,
      segments,
      selectedSegmentId,
    } = this.props;

    if (selectedSegmentId === null) {
      return `All ${scope}`;
    } else {
      const segment = find(segments, { id: selectedSegmentId });
      return segment ? segment.name : '-';
    }
  };

  render() {
    const {
      scope,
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
              scope={scope}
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
