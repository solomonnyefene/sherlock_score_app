import Button from 'components/button';
import Heading from 'components/layout/heading';
import MaterialIcon from 'material-icons-react';
import React, { Component } from 'react';
import allProviders from '../providers';
import styles from './appcues.module.scss';
import { Link } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import { observer, PropTypes as MobxTypes } from 'mobx-react';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
@observer
export default class ConnectAppcues extends Component {
  state = {
    accountId: ''
  };

  onAccountId = e => this.setState({ accountId: e.target.value });

  onSave = () => {
    const { provider } = this.props;
    const { accountId } = this.state;

    analytics.track('Destination integrated', {
      'Destination name': 'Appcues'
    });

    window.location = `/destinations/auth/${provider}/callback?account_id=${accountId}`;
  };

  render() {
    const { accountId } = this.state;
    const {
      provider,
      scoresStore: { currentScoreId }
    } = this.props;

    const { readableName, description } = allProviders().find(
      p => p.name === provider
    );

    return (
      <div>
        <Heading>
          <Link to={`/scores/${currentScoreId}/destinations`}>Connections</Link>{' '}
          / Connect to {readableName}
        </Heading>
        <div className={styles.content}>
          <div className={styles.card}>
            <span className={styles.description}>
              To send Sherlock data to Appcues enter your Appcues Account ID
              found{' '}
              <a target="_blank" href="https://my.appcues.com/account">
                here
              </a>
              . Note: Your Account ID is different from your API Key!
            </span>
            <input
              value={accountId}
              onChange={this.onAccountId}
              className={styles.accountId}
              placeholder="Enter Appcues Account ID"
              type="text"
            />
            <Button onClick={this.onSave} className={styles.connectButton}>
              Connect to Appcues
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
