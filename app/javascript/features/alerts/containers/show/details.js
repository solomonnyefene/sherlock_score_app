import React, { Suspense, useEffect } from 'react';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { useStateful, useBoolean } from 'react-hanger';
import useFetch from 'fetch-suspense';

import Details from 'features/alerts/components/show/details'
import Sidebar from 'features/alerts/components/show/sidebar'
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';
import Channel from 'features/alerts/components/show/channel';
import Trigger from 'features/alerts/components/show/trigger';
import Frequency from 'features/alerts/components/show/frequency';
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
  
  const saveAlert = newAlert => {
    const method = newAlert.id ? put : post;
    
    method(alertsPath(newAlert.id), newAlert);
  };

  return isCreate ? (
    <Details id={id} saveAlert={saveAlert} />
  ) : (
    <Suspense fallback="Loading...">
      <Page id={id} saveAlert={saveAlert} />
    </Suspense>
  );
};
