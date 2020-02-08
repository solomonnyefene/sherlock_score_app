import React, { Suspense } from 'react';

import Details from 'features/workflows/components/show/details';
import Subheading from 'components/subheading';
import api from 'api';
import isEmpty from 'lodash/isEmpty';
import traitsStore from '../../../traits/stores/traits';
import useFetch, { method } from 'util/hooks/use_fetch';
import { track } from 'util/track';
import { workflowsPath } from 'features/workflows/routes/helpers';

const WorkflowNotFound = () => <Subheading>Action not found</Subheading>;

export default ({ id, history, location }) => {
  const [workflow, isLoading, isError] = useFetch({
    condition: () => id !== 'new',
    method: method.GET,
    url: workflowsPath(id)
  });

  const [traitsLoaded, setTraitsLoaded] = React.useState(false);
  React.useEffect(() => {
    (async () => {
      await traitsStore.traits.loadTraits();
      setTraitsLoaded(true);
    })();
  }, [id]);

  const deleteWorkflow = async id => {
    await api.delete(workflowsPath(id));
    const bodyTrack = {
      'Action name': workflow.name,
      'Delivery type': workflow.channel,
      'Action type': workflow.type,
      Frequency: workflow.frequency
    };

    track('Action deleted', bodyTrack);
    history.push('/workflows');
  };

  const saveWorkflow = async (newWorkflow, redirect = true) => {
    const method = newWorkflow.alert.id ? api.put : api.post;
    const promise = method(workflowsPath(newWorkflow.alert.id), newWorkflow);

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
        deleteWorkflow={deleteWorkflow}
        history={history}
        id={id}
        isEdit
        saveWorkflow={saveWorkflow}
      />
    );
  }

  if (isLoading && !traitsLoaded) return null;

  if (isError) return <WorkflowNotFound />;

  return (
    !isEmpty(workflow) && (
      <Suspense fallback="Loading...">
        <Details
          deleteWorkflow={deleteWorkflow}
          history={history}
          id={id}
          isEdit={location.pathname.match(/edit/)}
          saveWorkflow={saveWorkflow}
          workflow={workflow}
        />
      </Suspense>
    )
  );
};
