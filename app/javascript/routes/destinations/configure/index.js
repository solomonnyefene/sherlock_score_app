import React, { Fragment, Component } from 'react';
import qs from 'qs';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter, Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import DeleteButton from 'components/delete_button';
import Notification from 'components/notification';
import PageHeader from 'components/page_header';
import Score from './score';
import Title from 'components/title';
import allProviders from '../providers';
import currentProductStore from 'features/current_product/store';
import styles from './index.module.scss';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
export default class ConfigureDestination extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  constructor(props) {
    super(props);

    const queryParams = this.parseQueryParams(props.location.search);
    if (queryParams.success) {
      const providerParam = props.match.params.provider;
      const provider = allProviders.find(i => i.name === providerParam);

      analytics.track('Destination integrated', {
        'Destination name': provider.readableName
      });
    }
    this.state = {
      authorization: null,
      connected: this.props.location.state
        ? this.props.location.state.connected
        : queryParams.success,
      connections: []
    };
  }

  componentDidMount() {
    this.fetchAuthorizationWithConnections();
  }

  fetchAuthorizationWithConnections = () => {
    const {
      match: {
        params: { provider: providerParam }
      }
    } = this.props;

    fetch(
      `/products/${
        currentProductStore.id
      }/connection_authorizations/${providerParam}`,
      {
        credentials: 'same-origin'
      }
    )
      .then(response => response.json())
      .then(authorization => {
        this.setState({
          authorization,
          connections: authorization.connections
        });
      });
  };

  parseQueryParams(searchString) {
    return qs.parse(searchString.substring(1));
  }

  renderSlack = () => {
    const { history } = this.props;

    const handleClick = () => history.push(`/alerts`);

    return (
      <Fragment>
        {`Please create Slack alerts in `}
        <span className={styles.link} onClick={handleClick}>
          Alerts
        </span>
        .
      </Fragment>
    );
  };

  renderScores = provider => {
    const { authorization, connections } = this.state;
    const { scoresStore } = this.props;

    return scoresStore.scores.items.map(score => {
      const connection = connections.find(c => c.score_id === score.id);

      return (
        <Score
          authorization={authorization}
          connection={connection}
          key={score.id}
          productId={currentProductStore.id}
          provider={provider}
          refetch={this.fetchAuthorizationWithConnections}
          score={score}
        />
      );
    });
  };

  renderConnect = provider => {
    const onConnectClick = () => {
      window.location = `/destinations/auth/${provider.name}`;
    };

    return (
      <Fragment>
        <Title>Connect {provider.readableName}</Title>
        <Button
          className={styles.connectButton}
          key={`connect-provider-${provider.name}`}
          onClick={onConnectClick}
          varienty="primary"
        >
          Sign into {provider.readableName}
        </Button>
      </Fragment>
    );
  };

  renderConfigure = provider => {
    const {
      authorization: { id }
    } = this.state;
    const isSlack = provider.name === 'slack';

    return (
      <Fragment>
        <Title>Configure {provider.readableName}</Title>
        <p className={styles.description}>
          {isSlack
            ? this.renderSlack()
            : "Please configure each score profile you'd like to sync."}
        </p>
        {!isSlack && this.renderScores(provider)}
        <DeleteButton
          onComplete={() => {
            this.fetchAuthorizationWithConnections();
            this.setState({ connected: false });
          }}
          text="Disconnect"
          url={`/products/${
            currentProductStore.id
          }/connection_authorizations/${id}`}
        />
      </Fragment>
    );
  };

  render() {
    const { authorization, connected } = this.state;
    const {
      location: { search },
      match: {
        params: { provider: providerParam }
      },
      scoresStore
    } = this.props;

    if (!authorization) {
      return 'Loading...';
    }

    const provider = allProviders.find(i => i.name === providerParam);

    // Handle the success query param. This is set after a user first
    // connects a destination. This logic should be moved to the connection
    // connection controller?
    let showSuccess = false;

    const queryParams = this.parseQueryParams(search);

    if (queryParams.success) {
      showSuccess = true;
    }

    const title = (
      <Title>
        <Link to={`/scores/${scoresStore.currentScoreId}/destinations`}>
          Connections
        </Link>
        {` / ${provider.readableName}`}
      </Title>
    );

    return (
      <div>
        <PageHeader box title={title} />
        {showSuccess && (
          <Notification.Success
            className={styles.success}
            message={`Congratulations! You are now connected with ${
              provider.readableName
            }!`}
          />
        )}
        <div className={styles.container}>
          <div className={styles.content}>
            <div className={styles.connectionTitle}>
              <div
                className={styles.icon}
                style={{ backgroundImage: `url(${provider.icon})` }}
              />
              <div>
                <Title>{provider.readableName}</Title>
                <p className={styles.description}>{provider.description}</p>
              </div>
            </div>
            <div className={styles.flexContainer}>
              <div className={styles.card}>{provider.details}</div>
              <div className={styles.card}>
                {connected
                  ? this.renderConfigure(provider)
                  : this.renderConnect(provider)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
