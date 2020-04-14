import React, { useState, useEffect } from 'react';
import { observer } from 'mobx-react';

import { injectStores } from 'lib/stores';
import Button from 'components/button_with_icon';
import LoadingBar from 'features/score/components/loading_bar';

const stores = {
  scoresStore: 'scoresStore',
};

const LoadingBarContainer = (props) => {
  const [$status, setStatus] = useState(props.status);
  const [$display, setDisplay] = useState('none');

  useEffect(() => {
    const fetchStatus = () => {
      const { scoresStore } = props;
      const score = scoresStore.currentScore;

      if (score.isUpdating) {
        return setTimeout(() => score.load().then(fetchStatus), 3000);
      }

      setStatus(score.isUpdating);
    };

    fetchStatus();
  }, [$status, props]);

  useEffect(() => {
    setStatus(props.status);

    if (props.status) {
      setDisplay('flex');
    }
  }, [props.status]);

  return (
    <LoadingBar
      backgroundColor={$status ? '#2983ED' : '#13CB88'}
      display={$display}
    >
      {$status ? (
        <>
          <strong>Your score profiles are currently being updated.</strong>
          &nbsp;It'll be a few minutes. In the meantime, you can still use
          Sherlock.
        </>
      ) : (
        <>
          <strong>Update complete!</strong>
          &nbsp; Please refresh to view the most up-to-date data.
          <Button variant="outline" onClick={() => window.location.reload()}>
            Refresh
          </Button>
        </>
      )}
    </LoadingBar>
  );
};

export default observer(injectStores(stores)(LoadingBarContainer));
