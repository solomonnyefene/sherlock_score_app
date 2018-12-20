import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react';

import { injectStores } from 'lib/stores';
import { titleize } from 'util/format';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Event extends Component {
  render () {
    const { value, scoresStore } = this.props;
    const { id, name } = value;

    return (
      <Link to={`/scores/${scoresStore.currentScoreId}/activity/${id}`}>
        {titleize(name)}
      </Link>
    )
  }
}

export default Event;
