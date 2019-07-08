import React from 'react';

import Select from 'components/km_select';
import ActivityTable from 'features/users/components/show/activity_table';
import styles from './activity_table.module.scss';

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Last 90 days', key: 90 },
  { name: 'Ever', key: -1 }
];

export default class ActivityTableContainer extends React.Component {
  state = {
    lookback: 7,
    scoredEvents: 0,
    totalEvents: 0,
  };

  setTitle = ({ adoptedEvents, scoredEvents }) => (
    this.setState({
      adoptedEvents,
      scoredEvents,
    })
  );

  onLookbackChange = ({ key }) => {
    this.setState({ lookback: key })
  };

  render() {
    const {
      adoptedEvents,
      scoredEvents,
    } = this.state;

    return (
      <div>
        <div className={styles.tableTitle}>
          <div>
            <span className={styles.titlePrimary}>
              {`${adoptedEvents || 0} scored events adopted`}
            </span>
            <span className={styles.titleSecondary}>
              {` / ${scoredEvents || 0} total`}
            </span>
          </div>
          <div className={styles.selectContainer}>
            <Select
              options={LOOKBACK_OPTIONS}
              value={this.state.lookback}
              onChange={this.onLookbackChange}
            />
          </div>
        </div>
        <div className={styles.tableBody}>
          <ActivityTable
            id={this.props.id}
            scope={this.props.scope}
            lookback={this.state.lookback}
            entityName={this.props.entityName}
            setTitle={this.setTitle}
          />
        </div>
      </div>
    );
  }
}
