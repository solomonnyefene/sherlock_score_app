import React, { Suspense } from "react";

import Details from "features/alerts/components/show/details";
import { alertsPath } from "features/alerts/routes/helpers";
import useFetch, { method } from "util/hooks/use_fecth";
import { post, put, destroy } from "util/request_helpers";
import isEmpty from "lodash/isEmpty";
import { track } from 'util/track';

const AlertNotFound = () => <div>Alert not found</div>;

export default ({ id, history, location }) => {
  const [alert, isLoading, isError] = useFetch({
    method: method.GET,
    url: alertsPath(id),
    condition: () => id !== "new"
  });
  const deleteAlert = async id => {
    await destroy(alertsPath(id));
    const bodyTrack = {
      'Alert name': alert.name,
      'Delivery type': alert.channel,
      'Alert type': alert.type,
      'Frequency': alert.frequency,
    };

    track('Alert deleted', bodyTrack)
    history.push("/alerts");
  };

  const saveAlert = async (newAlert, redirect = true) => {
    const method = newAlert.id ? put : post;
    const promise = method(alertsPath(newAlert.id), newAlert);

    return promise.then(res => {
      if ((res||{}).status && res.status !== 200) {
        throw new Error(res.messages[0]);
      } else if (redirect) {
        history.push("/alerts");
      }
      return res;
    });
  };

  if (id === "new") {
    return (
      <Details
        id={id}
        isEdit
        saveAlert={saveAlert}
        deleteAlert={deleteAlert}
        history={history}
      />
    );
  }

  if (isLoading) {
    return null;
  }

  if (isError) {
    return <AlertNotFound />;
  }

  const isNewAlert = id === "new";

  if (isNewAlert) {
    return (
      <Details
        id={id}
        saveAlert={saveAlert}
        deleteAlert={deleteAlert}
        isEdit={true}
        history={history}
      />
    );
  }

  return (
    !isEmpty(alert) && (
      <Suspense fallback="Loading..">
        <Details
          id={id}
          alert={alert}
          saveAlert={saveAlert}
          deleteAlert={deleteAlert}
          isEdit={location.pathname.match(/edit/)}
          history={history}
        />
      </Suspense>
    )
  );
};
