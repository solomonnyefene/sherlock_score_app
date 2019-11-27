import React, { Fragment, Component } from 'react';
import qs from 'qs';
import { Link } from 'react-router-dom';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

import Body from 'components/body';
import Button from 'components/button_with_icon';
import Card from './card';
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
      const provider = allProviders().find(i => i.name === providerParam);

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

  renderScores = provider => {
    const { authorization, connections } = this.state;
    const {
      scoresStore: { scores }
    } = this.props;

    return scores.items.map(score => {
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
    const token = document.querySelector('[name=csrf-token]').getAttribute('content');
    const url = `/destinations/auth/${provider.name}`

    return (
      <>
        <Title>Connect {provider.readableName}</Title>
        <form action={url} method='post'>
          <input name='authenticity_token' type='hidden' value={token} />
          <Button
            css={{
              marginTop: 20
            }}
            varienty="primary"
          >
            Sign into {provider.readableName}
          </Button>
        </form>
      </>
    );
  };

  renderConnectCards = data => (
    <div className={styles.cardsContainer}>
      {data.map(item => <Card data={item} />)}
    </div>
  )

  renderConfigure = provider => {
    const {
      authorization: { id }
    } = this.state;
    const isSlack = provider.name === 'slack';
    const isGmail = provider.name === 'gmail';

    // @TODO: Remove mock-data
    const mockGmailData = [
      {
        id: 0,
        email: 'psutherland@sherlockscore.com',
        connected: true
      },
      {
        id: 1,
        email: 'mle@sherlockscore.com',
        connected: true
      },
      {
        id: 2,
        email: 'dskaletsky@sherlockscore.com',
        connected: true
      },
      {
        id: 3,
        email: 'lhu@sherlockscore.com',
        connected: false
      },
      {
        id: 4,
        email: 'mbansil@sherlockscore.com',
        connected: false
      },
    ]

    return (
      <>
        <Title>{
          isGmail
            ? 'Connect your Gmail account'
            : `Configure ${provider.readableName}`}
        </Title>
        <Body>
          {isSlack ? (
            <SlackText />
          ) : (
            isGmail ? 'And send automated emails from your inbox' : "Please configure each score profile you'd like to sync."
          )}
        </Body>
        {!isSlack && isGmail ? this.renderConnectCards(mockGmailData) : this.renderScores(provider)}
        {!isGmail &&
          <DeleteButton
            onComplete={() => {
              this.fetchAuthorizationWithConnections();
              this.setState({ connected: false });
            }}
          text="Disconnect"
          url={`/products/${
            currentProductStore.id
          }/connection_authorizations/${id}`}
        />}
      </>
    );
  };

  render() {
    const { authorization, connected } = this.state;
    const {
      location: { search },
      match: {
        params: { provider: providerParam }
      },
      hasGmailConnection,
      scoresStore
    } = this.props;

    if (!authorization) {
      return 'Loading...';
    }

    const provider = allProviders(hasGmailConnection).find(i => i.name === providerParam);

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
      <>
        <PageHeader title={title} />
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
                <Body>{provider.description}</Body>
              </div>
            </div>
            <div className={styles.flexContainer}>
              <div className={styles.card}>{provider.details}</div>
              <div className={styles.card}>
                {connected || provider.name === 'gmail'
                  ? this.renderConfigure(provider)
                  : this.renderConnect(provider)}
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
}

const SlackText = () => (
  <>
    Please create Slack alerts in <Link to="/alerts">Alerts</Link>.
  </>
);
