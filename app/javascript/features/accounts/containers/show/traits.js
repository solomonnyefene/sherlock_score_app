import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import uuid from 'uuid/v4';
import moment from 'moment';
import findIndex from 'lodash/findIndex';
import cloneDeep from 'lodash/cloneDeep';
import filter from 'lodash/filter';
import startsWith from 'lodash/startsWith';
import isNil from 'lodash/isNil';

import NoTenure from 'components/no_tenure';
import TraitList from 'components/trait_list';
import { injectStores } from 'lib/stores';

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!) {
    account(id: $id, score_id: $scoreId) {
      id
      totalPeopleCount: total_people_count
      totalActivePeopleCount: total_active_people_count
      firstSeenDate: first_seen_date
      lastSeen: last_seen
      traits {
        name
        value
      }
    }
  }
`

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
export default class TraitsContainer extends React.Component {
  render() {
    const { account } = this.props.data;

    let traits = [
      { id: uuid(), value: '-', visible: true, name: 'Active users' },
      { id: uuid(), value: '-', visible: true, name: 'Total users'  },
      { id: uuid(), value: '-', visible: true, name: 'Last active'  },
      { id: uuid(), value: '-', visible: true, name: 'Tenure'       }
    ];

    if(account) {
      traits[0].value = account.totalActivePeopleCount.toString();
      traits[1].value = account.totalPeopleCount.toString();
      traits[2].value = !account.lastSeen
        ? 'Today'
        : `${account.lastSeen} day${account.lastSeen !== 1 ? 's' : ''} ago`;
      traits[3].value = isNil(account.firstSeenDate)
       ? <NoTenure />
       : `${moment.unix(account.firstSeenDate / 1000).fromNow(true)}`;
      
      const accountTraits = cloneDeep(account.traits);
      const mrrIndex = findIndex(
        accountTraits,
        trait => (trait.name || '').toLowerCase().indexOf('mrr') !== -1
      );
      
      if (mrrIndex !== -1) {
        traits.push({
          ...accountTraits[mrrIndex],
          visible: true
        });
        accountTraits.splice(mrrIndex, 1);
      }

      const filteredAccountTraits = filter(
        accountTraits, trait => !startsWith(trait.name, 'sherlock_score')
      );
      traits = traits.concat(filteredAccountTraits);
    }

    return (
      <React.Fragment>
        <h5>Traits</h5>
        <TraitList traits={traits} />
      </React.Fragment>
    )
  }
}
