import React from 'react';
import { track } from 'util/track';
import currentProductStore from 'features/current_product/store';

import Header from './components/header';
import Container from './components/container';
import { GROUP } from './constants';
import { get } from 'util/request_helpers';
import to from 'util/to';

export default () => {
  const [$scope, setScope] = React.useState(GROUP);
  const [$scores, setScores] = React.useState(window.Score.scores);
  const [$loading, setLoading] = React.useState(true);

  React.useEffect(
    () => {
      const doFetch = async () => {
        const [data, err] = await to(
          get(`app/products/${currentProductStore.id}/scores?scope=${$scope}`)
        );

        if (err) {
        }

        setScores(() => data);
        setLoading(() => false);
      };

      doFetch();
    },
    [$scope]
  );

  React.useEffect(() => {
    track('Scores list viewed');
  }, []);

  return (
    <>
      <Header />
      <Container
        empty={$loading}
        scores={$scores}
        scope={$scope}
        setScope={_score => {
          setLoading(() => true);
          setScores(() => window.Score.scores);
          setScope(() => _score);
        }}
      />
    </>
  );
};
