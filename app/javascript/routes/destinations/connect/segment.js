import Button from 'components/button';
import Heading from 'components/layout/heading';
import MaterialIcon from 'material-icons-react';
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
export default class ConnectSegment extends Component {
  state = {
    writeKey: ''
  };

  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  onWriteKey = e => this.setState({ writeKey: e.target.value });

  onSave = () => {
    const { provider } = this.props;
    const { writeKey } = this.state;

    analytics.track('Destination integrated', {
      'Destination name': 'Segment'
    });

    window.location = `/destinations/auth/${provider}/callback?write_key=${writeKey}`;
  };

  render() {
    const { writeKey } = this.state;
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
              To send Sherlock data back to Segment enter your write key.
            </span>
            <input
              value={writeKey}
              onChange={this.onWriteKey}
              className={styles.writeKey}
              placeholder="Enter Segment write key"
              type="text"
            />
            <Button onClick={this.onSave} className={styles.connectButton}>
              Connect to Segment
            </Button>
          </div>
        </div>
      </div>
    );
  }
}
