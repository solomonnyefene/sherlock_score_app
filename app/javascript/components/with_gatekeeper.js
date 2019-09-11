import { useEffect, useState } from 'react';
import API from '../api';

// Public: Conditionally renders the passed component if the given feature
//         is enabled for the given user.
//
// WrappedComponent - A React component that we want to conditionally render.
// actorId          - A String representing the actor, eg. 'User:1' or 'Account:2'.
// featureName      - A String for the feature name, eg. 'stories'.
//
// Returns a function that will be used to render JSX
export const withGatekeeper = (WrappedComponent, { actorId, featureName }) => {
  return props => {
    const [enabled, setEnabled] = useState(false);
    useEffect(() => {
      API.get(`/app/gatekeeper/actors/${actorId}?keys=${featureName}`).then(
        response => setEnabled(response.features[featureName].enabled)
      );
    });
    if (enabled) return <WrappedComponent {...props} />;
    return null;
  };
};
