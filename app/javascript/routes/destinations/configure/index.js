import React, { Fragment, Component } from "react";
import { withRouter, Link } from "react-router-dom";
import { observer, PropTypes as MobxTypes } from "mobx-react";
import qs from "qs";

import styles from "./index.module.scss";
import Score from "./score";
import allProviders from "../providers";
import Button from "components/button_with_icon";
import Notification from "components/notification";
import PageHeader from "components/page_header";
import currentProductStore from "features/current_product/store";
import { injectStores } from "lib/stores";

const stores = {
  scoresStore: "scoresStore"
};

@withRouter
@injectStores(stores)
@observer
export default class ConfigureDestination extends Component {
  state = {
    authorization: null,
    connections: []
  };

  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  constructor(props) {
    super(props);

    const queryParams = this.parseQueryParams(props.location.search);
    if (queryParams.success) {
      const providerParam = props.match.params.provider;
      const provider = allProviders.find(i => i.name === providerParam);

      analytics.track("Destination integrated", {
        "Destination name": provider.readableName
      });
    }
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
        credentials: "same-origin"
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
        </span>.
      </Fragment>
    );
  };

  renderScores = (provider) => {
    const { authorization, connections } = this.state;
    const { scoresStore } = this.props;

    return scoresStore.scores.items.map(score => {
      const connection = connections.find(c => c.score_id === score.id);

      return (
        <Score
          refetch={this.fetchAuthorizationWithConnections}
          authorization={authorization}
          connection={connection}
          provider={provider}
          productId={currentProductStore.id}
          score={score}
        />
      );
    });
  };

  renderConnect = (provider) => {
    const onConnectClick = () => {
      window.location = `/destinations/auth/${provider.name}`;
    };

    return (
      <Fragment>
        <h1 className={styles.title}>Connect {provider.readableName}</h1>
        <Button
          varienty="primary"
          onClick={onConnectClick}
          className={styles.connectButton}
          key={`connect-provider-${provider.name}`}
        >
          {`Sign into ${provider.readableName}`}
        </Button>
      </Fragment>
    );
  };

  renderConfigure = (provider) => {
    const isSlack = provider.name === 'slack';

    return (
      <Fragment>
        <h1 className={styles.title}>Configure {provider.readableName}</h1>
        <p className={styles.description}>
          {isSlack
            ? this.renderSlack()
            : 'Please configure each score profile you\'d like to sync.'
          }
        </p>
        {!isSlack && this.renderScores(provider)}
      </Fragment>
    );
  };

  render() {
    const { authorization } = this.state;
    const {
      location: {
        search,
        state: { connected = false }
      },
      match: {
        params: { provider: providerParam }
      },
      scoresStore
    } = this.props;

    if (!authorization) {
      return "Loading...";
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
      <h1 className={styles.title}>
        <Link to={`/scores/${scoresStore.currentScoreId}/destinations`}>
          Connections
        </Link>
        {` / ${provider.readableName}`}
      </h1>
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
                <h1 className={styles.title}>{provider.readableName}</h1>
                <p className={styles.description}>{provider.description}</p>
              </div>
            </div>
            <div className={styles.flexContainer}>
              <div className={styles.card}>
                {provider.details}
              </div>
              <div className={styles.card}>
                {connected ? this.renderConfigure(provider) : this.renderConnect(provider)}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
