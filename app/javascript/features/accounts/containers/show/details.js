import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import uuid from 'uuid/v4';

import styles from './details.scss';
import Avatar from 'components/avatar';
import Card from 'components/card';
import TabbedView from 'components/tabbed_view';
import TraitList from 'components/trait_list';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { injectStores } from 'lib/stores';
import Graph from './graph';
import Segments from './segments';
import UserTable from './user_table';
// import ActivityTable from './activity_table';

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!) {
	  account(id: $id, score_id: $scoreId) {
	  	id
      name
      totalPeopleCount: total_people_count
      totalActivePeopleCount: total_active_people_count
      traits {
        name
        value
      }
    }
  }
`;

const stores = {
  scoresStore: 'scoresStore'
};

const options = ({ scoresStore, id }) => ({
  variables: {
    id: parseInt(id, 10),
    scoreId: scoresStore.currentScoreId
  }
});

@injectStores(stores)
@observer
@graphql(QUERY, { options })
export default class AccountDetails extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    subscription: PropTypes.shape({
      status: PropTypes.string,
      trial_end: PropTypes.string,
      stripe_plan_id: PropTypes.string
    }).isRequired
  }

  constructor (props) {
    super(props);
    
    analytics.track('Account detail page viewed');
  }

  render () {
    const { data, id } = this.props
    const { networkStatus, error, account } = data

    const { stripe_plan_id } = this.context.subscription

    // Trial users will get hit with the pay wall so we don't worry about them.
    if (stripe_plan_id === 'watson_monthly' || stripe_plan_id === 'watson_annual') {
      return <Upgrade />
    }

    let name = { value: '-' };
    let traits = [
      {
        id: uuid(),
        name: 'Active users',
        value: '-',
        visible: true
      },
      {
        id: uuid(),
        name: 'Total users',
        value: '-',
        visible: true
      }
    ];

    if(account) {
      name = account.traits.find(t => t.name === 'name') || { value: account.id };
      traits[0].value = account.totalActivePeopleCount.toString();
      traits[1].value = account.totalPeopleCount.toString();
      traits = traits.concat(account.traits);
    }

    return (
      <div className={styles.wrapper}>
        <div className={styles.left}>
          <Card>
            <div className={styles.photoContainer}>
              <Avatar email="none" size={75} className={styles.center} />
              <h1>{name.value}</h1>
            </div>
            <div className={styles.innerContainer}>
              <h5>Traits</h5>
              <TraitList traits={traits} />
            </div>
            <Segments id={id} />
          </Card>
        </div>
        <div className={styles.right}>
          <Card className={styles.chartCard}>
            <Graph id={id} />
          </Card>
          <Card className={styles.tableCard}>
            <TabbedView>
              <TabbedView.View tab="users" label="Users">
                <UserTable id={id} />
              </TabbedView.View>
              <TabbedView.View tab="activity" label="Activity breakdown" hidden />
              {/*<TabbedView.View tab="activity" label="Activity breakdown">
                <div className={styles.tableContainer}>
                  <div className={styles.tableTitle}>
                    <h5>Activity breakdown</h5>
                    <div className={styles.selectContainer}>
                      <Select options={OPTIONS} value={30} />
                    </div>
                  </div>
                  <div className={styles.tableBody}>
                    <table>
                      <thead>
                        <tr>
                          <th>Event</th>
                          <th>Times</th>
                          <th>% of Total Score</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Campaigns selected</td>
                          <td>10</td>
                          <td><Percent cellData={47} /></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </TabbedView.View>*/}
            </TabbedView>
          </Card>
        </div>
      </div>
    )
  }
}
