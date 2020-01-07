import React, { Suspense } from 'react';

import Details from 'features/workflows/components/show/details';
import { workflowsPath } from 'features/workflows/routes/helpers';
import useFetch, { method } from 'util/hooks/use_fetch';
import isEmpty from 'lodash/isEmpty';
import { track } from 'util/track';
import api from 'api';

const WorkflowNotFound = () => <div>Workflow not found</div>;

export default ({ id, history, location }) => {
  const [workflow, isLoading, isError] = useFetch({
    method: method.GET,
    url: workflowsPath(id),
    condition: () => id !== 'new'
  });

  const deleteWorkflow = async id => {
    await api.delete(workflowsPath(id));
    const bodyTrack = {
      'Workflow name': workflow.name,
      'Delivery type': workflow.channel,
      'Workflow type': workflow.type,
      Frequency: workflow.frequency
    };

    track('Workflow deleted', bodyTrack);
    history.push('/workflows');
  };

  const saveWorkflow = async (newWorkflow, redirect = true) => {
    const method = newWorkflow.id ? api.put : api.post;
    const promise = method(workflowsPath(newWorkflow.id), newWorkflow);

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
        id={id}
        isEdit
        saveWorkflow={saveWorkflow}
        deleteWorkflow={deleteWorkflow}
        history={history}
      />
    );
  }

  if (isLoading) {
    return null;
  }

  if (isError) {
    return <WorkflowNotFound />;
  }

  return (
    !isEmpty(workflow) && (
      <Suspense fallback="Loading..">
        <Details
          id={id}
          workflow={workflow}
          saveWorkflow={saveWorkflow}
          deleteWorkflow={deleteWorkflow}
          isEdit={location.pathname.match(/edit/)}
          history={history}
        />
      </Suspense>
    )
  );
};
