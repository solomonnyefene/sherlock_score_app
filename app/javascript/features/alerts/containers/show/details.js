import React, { Suspense, useEffect } from 'react';
import useFetch from 'fetch-suspense';

import Details from 'features/alerts/components/show/details'
import { alertsPath } from 'features/alerts/routes/helpers';
import { post, put } from 'util/request_helpers';

const AlertNotFound = () => (
  <div>Alert not found</div>
);

const Page = (props) => {
  let response;
  try {
    response = useFetch(alertsPath(props.id));
  } catch (fetchError) {
    if (fetchError instanceof Promise) {
      throw fetchError;
    }

    return <AlertNotFound />;
  }

  return <Details {...props} alert={response} />;
};

export default ({ id, history }) => {
  const isCreate = id === 'new';
  
  const saveAlert = async (newAlert, redirect = true) => {
    const method = newAlert.id ? put : post;
    
    const promise = method(alertsPath(newAlert.id), newAlert);

    if (redirect) {
      await promise
      history.push('/alerts')
    }

    return promise;
    
  };

  return isCreate ? (
    <Details id={id} saveAlert={saveAlert} />
  ) : (
    <Suspense fallback="Loading...">
      <Page id={id} saveAlert={saveAlert} />
    </Suspense>
  );
};
