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
    const { id } = React.useContext(UserContext);
    const { data: { features } = {} } = useQuery(
      ['features', { actorId: actorId || id, featureName }],
      getFeature
    );
    if (features && features[featureName].enabled) {
      return <WrappedComponent {...props} />;
    } else {
      return null;
    }
  };
};

const getFeature = ({ actorId, featureName }) =>
  API.get(`/app/gatekeeper/actors/${actorId}?keys=${featureName}`);
