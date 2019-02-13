import React from 'react';
import { withRouter } from 'react-router-dom';

import { injectStores } from 'lib/stores';
import Details from 'features/activation/components/details/index';

const conditions = [
  {
    title: 'Account has done sent message more than 2,000 times ever ever ever ever ever ever ever ever ever ever ever ever',
    completed: true,
  },
  {
    title: 'Account has trait live surveys more than 2',
    completed: true,
  },
  {
    title: 'Account has done connected data at least 1 times ever',
    completed: true,
  },
  {
    title: 'Account has trait active accounts more than 10',
    completed: false,
  },
];

const stores = {
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
export default class DetailsContainer extends React.Component {
  handleActivation = () => {
    const {
      history,
      scoresStore: {
        currentScoreId,
      },
    } = this.props;

    history.push(`/scores/${currentScoreId}/accounts/activation`);
  };

  render() {
    return (
      <Details
        conditions={conditions}
        onSettingsClick={this.handleActivation}
      />
    );
  }
}
