import React from 'react';
import { track } from 'util/track';
import currentProductStore from 'features/current_product/store';

import Header from './components/header';
import Container from './components/container';
import { GROUP } from './constants';
import api from 'api';
import to from 'util/to';
import { useRole } from '../../../../lib/hooks/useRole';

export default () => {
  const [$scope, setScope] = React.useState(GROUP);
  const [$scores, setScores] = React.useState(window.Score.scores);
  const [$loading, setLoading] = React.useState(true);
  const { checkScorePermission } = useRole();

  React.useEffect(() => {
    const doFetch = async () => {
      const [data, err] = await to(
        api.get(`app/products/${currentProductStore.id}/scores?scope=${$scope}`)
      );

      if (err) {
      }
      var scores = (data || []).filter((opt) => {
        var [view_profile, view_edit_profile] = checkScorePermission(opt.id, [
          'view_profile',
          'view_edit_profile',
        ]);
        return view_profile || view_edit_profile;
      });

      setScores(() => scores);
      setLoading(() => false);
    };

    doFetch();
  }, [$scope]);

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
        setScope={(_score) => {
          setLoading(() => true);
          setScores(() => window.Score.scores);
          setScope(() => _score);
        }}
      />
    </>
  );
};
