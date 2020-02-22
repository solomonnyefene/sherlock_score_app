import React from 'react';
import qs from 'qs';
import zipObject from 'lodash/zipObject';

import Destination from './destination';
import Failure from '../../../components/notification/error';
import PageHeader from '../../../components/page_header';
import PageTitle from '../../../components/page_title';
import allProviders from '../providers';
import currentProductStore from '../../../features/current_product/store';
import theme from '../../../theme';

const ERROR_MESSAGES = {
  invalid_permissions:
    'You have insufficient permissions. An admin of your destination needs to integrate Sherlock.',
  invalid_plan: 'You can only connect to Segment with your plan.'
};

export const DestinationList = ({
  authorizationsByIntegration = {},
  hasGmailConnection,
  location: { search = '' } = {}
}) => {
  const queryParams = qs.parse(search.substring(1));
  const error = queryParams.error;

  const destinations = allProviders(hasGmailConnection).map((p, i) => {
    const authorization = authorizationsByIntegration[p.name];
    if (!authorization) {
      return null;
    }
    return <Destination key={i} provider={p} authorization={authorization} />;
  });

  return (
    <div>
      <PageHeader title={<PageTitle value="Connections" />} />
      {error && (
        <Failure
          css={{
            margin: '32px 32px 0'
          }}
          message={
            ERROR_MESSAGES[error] ||
            'Sorry, something went wrong. Please try again later.'
          }
        />
      )}
      <div css={{ padding: 32 }}>
        <div
          css={{
            backgroundColor: theme.colors.backgroundColor,
            border: `1px solid ${theme.colors.borderColor}`,
            display: 'grid',
            gridGap: '2rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
            padding: 32
          }}
        >
          {destinations}
        </div>
      </div>
    </div>
  );
};

const WithData = props => {
  const [
    authorizationsByIntegration,
    setAuthorizationsByIntegration
  ] = React.useState([]);

  React.useEffect(() => {
    const fetchAuthorizations = async () => {
      try {
        const response = await fetch(
          `/products/${currentProductStore.id}/connection_authorizations`,
          {
            credentials: 'same-origin'
          }
        );
        const connectionAuthorizations = await response.json();
        const integrations = connectionAuthorizations.map(c => c.integration);

        setAuthorizationsByIntegration(
          zipObject(integrations, connectionAuthorizations)
        );
      } catch (error) {
        alert(error.message);
      }
    };
    fetchAuthorizations();
  }, []);
  return (
    <DestinationList
      authorizationsByIntegration={authorizationsByIntegration}
      {...props}
    />
  );
};

export default WithData;
