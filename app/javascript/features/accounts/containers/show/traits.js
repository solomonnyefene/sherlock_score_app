import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import uuid from 'uuid/v4';
import moment from 'moment';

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
      { id: uuid(), value: '-', visible: false, name: 'First seen'   },
      //{ id: uuid(), value: '-', visible: true, name: 'MRR'          }
    ];

    if(account) {
      traits[0].value = account.totalActivePeopleCount.toString();
      traits[1].value = account.totalPeopleCount.toString();
      traits[2].value = !account.lastSeen
        ? 'Today'
        : `${account.lastSeen} day${account.lastSeen !== 1 ? 's' : ''} ago`;
      traits[3].value = `${moment.unix(account.firstSeenDate / 1000).fromNow()}`;
      traits = traits.concat(account.traits);
    }

    return (
      <React.Fragment>
        <h5>Traits</h5>
        <TraitList traits={traits} />
      </React.Fragment>
    )
  }
}
