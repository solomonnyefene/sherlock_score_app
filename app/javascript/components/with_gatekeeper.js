import { useEffect, useState } from 'react';
import API from 'api';

export const withGatekeeper = (WrappedComponent, { actorId, featureName }) => {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    API.get(`/app/gatekeeper/actors/${actorId}?keys=${featureName}`).then(
      response => setEnabled(response.features[featureName].enabled)
    );
  });
  if (enabled) return WrappedComponent;
  return null;
};
