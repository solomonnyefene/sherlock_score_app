import Button from 'components/button';
import Heading from 'components/layout/heading';
import React, { Component } from 'react';
import allProviders from '../providers';
import styles from './segment.module.scss';
import { Link } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
export default class ConnectCopper extends Component {
  state = {
    apiToken: '',
    email: ''
  };

  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  onApiToken = e => this.setState({ apiToken: e.target.value });
  onEmail = e => this.setState({ email: e.target.value });

  onSave = () => {
    const { provider } = this.props;
    const { apiToken, email } = this.state;

    analytics.track('Destination integrated', {
      'Destination name': 'Copper'
    });

    window.location = `/destinations/auth/${provider}/callback?api_token=${apiToken}&email=${email}`;
  };

  render() {
    const { apiToken, email } = this.state;
    const { provider, scoresStore } = this.props;

    const { readableName, description } = allProviders().find(
      p => p.name === provider
    );

    return (
      <div>
        <Heading>
          <Link to={`/scores/${scoresStore.currentScoreId}/destinations`}>
            Connections
          </Link>{' '}
          / Connect to {readableName}
        </Heading>
        <div className={styles.content}>
          <div className={styles.card}>
            <span className={styles.description}>
              To send Sherlock data back to Copper enter your Copper API token along with the email address of the user who generated the token.
            </span>
            <input
              value={apiToken}
              onChange={this.onApiToken}
              className={styles.writeKey}
              placeholder="Enter Copper API token"
              type="text"
            />
            <input
              value={email}
              onChange={this.onEmail}
              className={styles.writeKey}
              placeholder="Enter Copper email address"
              type="text"
            />
            <Button onClick={this.onSave} className={styles.connectButton}>
              Connect to Copper
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
