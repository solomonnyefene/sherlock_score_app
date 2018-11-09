import React from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';

import styles from './activity_table.scss';
import Table from 'components/table/simple';
import { toCapitalizedWords } from 'util/casing';
import { numeric, round } from 'util/format';
import lookup from 'decorators/simple_lookup';
import isNil from 'lodash/isNil';

const COLUMNS =[
  {
    id: 'name',
    name: 'Event',
    render: ({ name }) => toCapitalizedWords(name)
  },
  {
    id: 'counts',
    name: 'Times',
    type: 'number',
    width: 90,
    render: ({ counts }) => numeric(round(counts, 1))
  },
  {
    id: 'weight',
    name: 'Weight',
    type: 'number',
    width: 70,
    render: ({ weight }) => weight ? numeric(weight) : null
  },
  {
    id: 'event_score',
    name: 'Total Weight',
    type: 'number',
    width: 110,
    render: ({ event_score }) => event_score ? numeric(round(event_score, 1)) : null
  },
  {
    id: 'event_score',
    name: '% of Total Score',
    type: 'percent',
    width: 140,
    render: ({ percentage_of_total_score }) => {
      return round(percentage_of_total_score, 1);
    }
  }
];

const path = ({ userId, scoresStore, lookback }) => {
  const scoreId = scoresStore.currentScoreId;
  const url = `/app/scores/${scoreId}/active_user_breakdowns/${userId}`;

  return isNil(lookback) ? url : `${url}?lookback=${lookback}`;
};

const shouldUpdate = (prevProps, props) => (
  (prevProps.currentScore.id !== props.currentScore.id)
  || (prevProps.lookback !== props.lookback)
);

@lookup({ path, shouldUpdate })
@observer
export default class ActivityTableContainer extends React.Component {
  static propTypes = {
    lookup: PropTypes.object,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookback: PropTypes.number,
  };

  state = {
    showUnscored: false
  };

  toggleShowUnscored = () => {
    this.setState({ showUnscored: !this.state.showUnscored });
  };

  render () {
    const data = this.props.lookup ? this.props.lookup.breakdown : [];
    const filteredData = this.state.showUnscored ? data : data.filter(
      event => event.weight
    );

    return (
      <React.Fragment>
        <Table
          sortable={false}
          columns={COLUMNS}
          data={filteredData}
        />
        <div className={styles.unscoredToggle}>
          <a onClick={this.toggleShowUnscored}>
            {
              this.state.showUnscored
                ? 'Hide unscored events'
                : 'Show unscored events'
            }
          </a>
        </div>
      </React.Fragment>
    );
  }
}
