import React from 'react';
import { track } from 'util/track';
import useFetch from 'util/hooks/use_fetch';
import currentProductStore from 'features/current_product/store';

import Header from './components/header';
import Container from './components/conteiner';
import { GROUP } from './constants';

export default () => {
  const [$scope, setScope] = React.useState(GROUP);
  const [scores = [], loading] = useFetch({
    url: `app/products/${currentProductStore.id}/scores`
  });

  React.useEffect(() => {
    track('Scores list viewed');
  }, []);

  return (
    <>
      <Header />
      <Container
        empty={loading}
        scores={scores}
        scope={$scope}
        setScope={setScope}
      />
    </>
  );
};
