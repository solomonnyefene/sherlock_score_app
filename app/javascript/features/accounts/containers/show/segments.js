import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';

import Segments from 'components/segments';
import { injectStores } from 'lib/stores';

const QUERY = gql`
  query Account($id: Int!, $scoreId: Int!) {
    account(id: $id, score_id: $scoreId) {
      id
      segments {
        id
        name
        kind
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
export default class SegmentsContainer extends React.Component {
  render() {
    const { account } = this.props.data;
    if (!account) {
      return null;
    }
    
    const { currentScoreId } = this.props.scoresStore;
    const { segments } = account;

    return <Segments scoreId={currentScoreId} segments={segments} />;
  }
}
