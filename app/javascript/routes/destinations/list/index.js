import React from 'react';
import qs from 'qs';
import { useQuery } from 'react-query';

import DestinationCard from '../../../components/destination_card';
import Failure from '../../../components/notification/error';
import PageHeader from '../../../components/page_header';
import PageTitle from '../../../components/page_title';
import allProviders from '../providers';
import api from '../../../api';
import currentProductStore from '../../../features/current_product/store';
import theme from '../../../theme';
import { AccountContext } from '../../../lib/context';

const ERROR_MESSAGES = {
  invalid_permissions:
    'You have insufficient permissions. An admin of your destination needs to integrate Sherlock.',
  invalid_plan: 'You can only connect to Segment with your plan.',
};

export const DestinationList = ({
  authorizationsByIntegration = {},
  hasGmailConnection,
  location: { search = '' } = {},
}) => {
  const {
    limits: { premium_connections: { limited } = {} } = {
      premiumConnections: {},
    },
  } = React.useContext(AccountContext);
  const queryParams = qs.parse(search.substring(1));
  const error = queryParams.error;

  const destinations = allProviders({
    hasGmailConnection,
    premiumConnections: !limited,
  }).map((provider, index) => {
    const authorization = authorizationsByIntegration[provider.name] || {};
    return (
      <DestinationCard
        authorization={authorization}
        key={index}
        provider={provider}
      />
    );
  });

  return (
    <div>
      <PageHeader title={<PageTitle value="Connections" />} />
      {error && (
        <Failure
          css={{
            margin: '32px 32px 0',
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
            backgroundColor: theme.colors.contentBackground,
            border: `1px solid ${theme.colors.borderColor}`,
            display: 'grid',
            gridGap: '2rem',
            gridTemplateColumns: 'repeat(auto-fit, minmax(440px, 1fr))',
            padding: 32,
          }}
        >
          {destinations}
        </div>
      </div>
    </div>
  );
};

const WithData = (props) => {
  const { data = [] } = useQuery(['connection_authorizations'], () =>
    api.get(`/products/${currentProductStore.id}/connection_authorizations`)
  );

  return <DestinationList authorizationsByIntegration={data} {...props} />;
};

export default WithData;
