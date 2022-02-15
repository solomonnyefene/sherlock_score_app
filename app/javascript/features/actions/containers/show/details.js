import React, { Suspense } from 'react';

import Details from 'features/actions/components/show/details';
import Loading from 'components/loading';
import Subheading from 'components/subheading';
import api from '../../../../api';
import isEmpty from 'lodash/isEmpty';
import traitsStore from '../../../traits/stores/traits';
import { actionsPath, connectionsPath } from 'features/actions/routes/helpers';
import { track } from 'util/track';
import { queryCache, useMutation, useQuery } from 'react-query';

const ActionNotFound = () => <Subheading>Action not found</Subheading>;
const ConnectionsErr = () => <Subheading>Connections could not be loaded</Subheading>;

export default ({ id, history, location }) => {
  const [traitsLoaded, setTraitsLoaded] = React.useState(false);
  React.useEffect(() => {
    (async () => {
      await traitsStore.traits.loadTraits();
      setTraitsLoaded(true);
    })();
  }, [id]);

  const deleteAction = async (id) => {
    await api.delete(actionsPath(id));
    const bodyTrack = {
      'Action name': action.name,
      'Delivery type': action.channel,
      'Action type': action.type,
      Frequency: action.frequency,
    };

    track('Action deleted', bodyTrack);
    history.push('/actions');
  };

  const saveAction = async (newAction, redirect = true) => {
    const method = newAction.alert.id ? api.put : api.post;
    const promise = method(actionsPath(newAction.alert.id), newAction);

    return promise.then((res) => {
      if ((res || {}).status && res.status !== 200) {
        throw new Error(res.messages[0]);
      } else if (redirect) {
        history.push('/actions');
      }
      return res;
    });
  };

  const [mutate] = useMutation(saveAction);

  const fetchConnections = () => api.get(connectionsPath());
  const { data: connections, ...connectionRes } = useQuery(
    'connections',
    fetchConnections
  );
  if (connectionRes.error) {
    return <ConnectionsErr />
  }

  if (id === 'new') {
    return (
      <Details
        deleteAction={deleteAction}
        history={history}
        id={id}
        isEdit
        saveAction={mutate}
        connections={connections}
      />
    );
  }

  const fetchAction = (key, { id }) => api.get(actionsPath(id));
  const { data: action, status, error, isFetching } = useQuery(
    ['actions', { id }],
    fetchAction
  );

  if (error) return <ActionNotFound />;

  if (status === 'loading' || isFetching || !traitsLoaded) {
    return (
      <div className="flex justify-center flex-1 pt-8">
        <Loading />
      </div>
    );
  }
  console.log('TESTING-action', action)
  return (
    !isEmpty(action) && (
      <Suspense fallback="Loading...">
        <Details
          deleteAction={deleteAction}
          history={history}
          id={id}
          isEdit={location.pathname.match(/edit/)}
          saveAction={mutate}
          action={action}
          connections={connections}
        />
      </Suspense>
    )
  );
};
