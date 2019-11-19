import React from 'react';
import qs from 'qs';
import zipObject from 'lodash/zipObject';

import Destination from './destination';
import Notification from 'components/notification';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import allProviders from '../providers';
import currentProductStore from 'features/current_product/store';
import styles from './index.module.scss';

const ERROR_MESSAGES = {
  invalid_permissions:
    'You have insufficient permissions. An admin of your destination needs to integrate Sherlock.',
  invalid_plan: 'You can only connect to Segment with your plan.'
};

class Destinations extends React.Component {
  state = {
    authorizationsByIntegration: []
  };

  fetchAuthorizations = () => {
    fetch(`/products/${currentProductStore.id}/connection_authorizations`, {
      credentials: 'same-origin'
    })
      .then(response => response.json())
      .then(connection_authorizations => {
        // Normalize our data.
        const integrations = connection_authorizations.map(c => c.integration);
        const authorizationsByIntegration = zipObject(
          integrations,
          connection_authorizations
        );

        this.setState({
          authorizationsByIntegration
        });
      })
      .catch(e => alert(e.message));
  };

  componentDidMount() {
    this.fetchAuthorizations();
  }

  render() {
    const { authorizationsByIntegration } = this.state;
    const {
      location: { search },
      hasGmailConnection
    } = this.props;

    // Ya'll got errors?
    const queryParams = qs.parse(search.substring(1));
    const error = queryParams.error;

    // Map the providers to destination components.
    const destinations = allProviders(hasGmailConnection).map((p, i) => {
      const authorization = authorizationsByIntegration[p.name] || {};
      return <Destination key={i} provider={p} authorization={authorization} />;
    });

    return (
      <div>
        <PageHeader title={<PageTitle value="Connections" />} />
        {error && (
          <Notification.Failure
            className={styles.error}
            message={ERROR_MESSAGES[error]}
          />
        )}
        <div className={styles.content}>
          <div className={styles.destinations}>{destinations}</div>
        </div>
      </div>
    );
  }
}

export default Destinations;
