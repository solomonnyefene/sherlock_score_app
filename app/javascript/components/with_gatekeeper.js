import React from 'react';
import API from '../api';
import { UserContext } from '../lib/context';
import { useQuery } from 'react-query';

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
    const { id: userId } = React.useContext(UserContext);
    const id = actorId || `User:${userId}`;
    const {
      data: { features } = { features: { [featureName]: { enabled: false } } }
    } = useQuery(['features', { actorId: id, featureName }], getFeature);
    if (features[featureName].enabled) {
      return <WrappedComponent {...props} />;
    } else {
      return null;
    }
  };
};

const getFeature = (key, { actorId, featureName }) =>
  API.get(`/app/gatekeeper/actors/${actorId}?keys=${featureName}`);
