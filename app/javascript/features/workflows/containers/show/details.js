import React, { Suspense } from 'react';

import Details from 'features/workflows/components/show/details';
import Subheading from 'components/subheading';
import api from 'api';
import isEmpty from 'lodash/isEmpty';
import traitsStore from '../../../traits/stores/traits';
import useFetch, { method } from 'util/hooks/use_fetch';
import { track } from 'util/track';
import { actionsPath } from 'features/workflows/routes/helpers';

const ActionNotFound = () => <Subheading>Action not found</Subheading>;

export default ({ id, history, location }) => {
  const [action, isLoading, isError] = useFetch({
    condition: () => id !== 'new',
    method: method.GET,
    url: actionsPath(id)
  });

  const [traitsLoaded, setTraitsLoaded] = React.useState(false);
  React.useEffect(() => {
    (async () => {
      await traitsStore.traits.loadTraits();
      setTraitsLoaded(true);
    })();
  }, [id]);

  const deleteAction = async id => {
    await api.delete(actionsPath(id));
    const bodyTrack = {
      'Action name': action.name,
      'Delivery type': action.channel,
      'Action type': action.type,
      Frequency: action.frequency
    };

    track('Action deleted', bodyTrack);
    history.push('/workflows');
  };

  const saveAction = async (newAction, redirect = true) => {
    const method = newAction.alert.id ? api.put : api.post;
    const promise = method(actionsPath(newAction.alert.id), newAction);

    return promise.then(res => {
      if ((res || {}).status && res.status !== 200) {
        throw new Error(res.messages[0]);
      } else if (redirect) {
        history.push('/workflows');
      }
      return res;
    });
  };

  if (id === 'new') {
    return (
      <Details
        deleteAction={deleteAction}
        history={history}
        id={id}
        isEdit
        saveAction={saveAction}
      />
    );
  }

  if (isLoading && !traitsLoaded) return null;

  if (isError) return <ActionNotFound />;

  return (
    !isEmpty(action) && (
      <Suspense fallback="Loading...">
        <Details
          deleteAction={deleteAction}
          history={history}
          id={id}
          isEdit={location.pathname.match(/edit/)}
          saveAction={saveAction}
          action={action}
        />
      </Suspense>
    )
  );
};
