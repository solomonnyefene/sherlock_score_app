import React from 'react';
import { injectStores } from 'lib/stores';
import { track } from 'util/track';
import compose from 'lib/compose';

import Header from './components/header';
import Container from './components/conteiner'
import { GROUP } from './constants'

const stores = {
  scoresStore: 'scoresStore'
};

export default compose(
  injectStores(stores)
)(props => {
  const [$scope, setScope] = React.useState(GROUP);

  React.useEffect(() => {
    track('Scores list viewed');
  }, []);

  const { scoresStore } = props;

  const scores = scoresStore.scores.items;

  return (
    <>
      <Header />
      <Container scores={scores} scope={$scope} setScope={setScope} />
    </>
  );
});
