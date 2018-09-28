import React from 'react';
import { observer } from 'mobx-react';
import { graphql } from 'react-apollo';
import gql from 'graphql-tag';
import { Link } from 'react-router-dom'

import Badge from 'components/badge';
import styles from './segments.scss';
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

    return (
      <div className={styles.segmentsContainer}>
        <h5>Segments</h5>
        <div className={styles.segments}>
          {segments.map(segment => (
            <div key={segment.id}>
              <Link to={`/scores/${currentScoreId}/segments/${segment.id}`}>
                <Badge className={styles.segment}>{segment.name}</Badge>
              </Link>
            </div>
          ))}
          {!segments.length && <span>No segments yet for this account.</span>}
        </div>
      </div>
    )
  }
}
