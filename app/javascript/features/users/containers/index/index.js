import React from 'react';
import { observer } from 'mobx-react';
import { Redirect } from 'react-router'

import Stats from 'features/users/containers/index/stats';
import Heading from 'components/layout/heading';
import Card from 'components/card';
import styles from './index.scss';
import TabbedView from 'components/tabbed_view';
import UsersTable from 'features/users/containers/index/users_table';
import SegmentsMenu from 'components/segments_menu';
import lookup from 'decorators/simple_lookup';
import SegmentTitle from 'components/segment_title';
import find from 'lodash/find';
import ActivityTable from 'features/users/containers/index/activity_table';

const path = ({ scoresStore }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/users-segments`;
};

const shouldUpdate = (prevProps, props) => (
  prevProps.currentScore.id !== props.currentScore.id
);

@lookup({ path, shouldUpdate })
@observer
class Users extends React.Component {
  state = {
    selectedSegmentId: null,
    redirectToCreateSegment: false
  };

  componentDidMount () {
    analytics.track('User overview viewed');
  }

  onSettingsClick = () => {
    this.setState(prevState => ({ showSettings: !prevState.showSettings }));
  };

  onSelectSegment = (id) => {
    this.setState({ selectedSegmentId: id })
  };

  getSelectedSegmentName = () => {
    const { selectedSegmentId } = this.state;
    const { segments } = this.props.lookup || {};

    if (selectedSegmentId === null) {
      return 'All users';
    } else {
      const segment = find(segments, seg => seg.id === selectedSegmentId);
      return segment ? segment.name : '-';
    }
  };

  render() {
    if (this.state.redirectToCreateSegment) {
      const { currentScoreId } = this.props.scoresStore;
      return (
        <Redirect to={{
          pathname: `/scores/${currentScoreId}/segments/new`,
          state: { scope: 'user' }
        }} />
      );
    }

    const { selectedSegmentId } = this.state;    
    const { segments, total } = this.props.lookup || {};

    return (
      <div>
        <Heading>
          Users
        </Heading>
        <div className={styles.container}>
          <div className={styles.left}>
            <SegmentsMenu
              scope="users"
              segments={segments}
              selectedSegmentId={selectedSegmentId}
              onSelectSegment={this.onSelectSegment}
              totalCount={total}
              onAdd={() => this.setState({ redirectToCreateSegment: true })}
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

export default Users;
