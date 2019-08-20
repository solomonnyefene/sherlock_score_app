import React, { Component } from 'react';
import cx from 'classnames';
import { groupBy } from 'lodash';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';

import Title from 'components/title';
import styles from './destination.module.scss';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore'
};

@withRouter
@injectStores(stores)
@observer
export default class Destination extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  handleClick = () => {
    const {
      history,
      provider: { name },
      authorization: { id, integration },
      scoresStore: { currentScoreId }
    } = this.props;

    const provider = integration || name;

    if (provider === 'sherlock_chrome_extension') {
      return null;
    }

    history.push(`/scores/${currentScoreId}/destinations/${provider}`, {
      connected: !!id
    });
  };

  renderScoreCount = () => {
    const { connections } = this.props.authorization;
    const activeConnections = connections.filter(c => c.active);
    const connectionsByScore = groupBy(activeConnections, 'score_id');
    const count = Object.keys(connectionsByScore).length;

    return (
      <div className={styles.right}>
        <div className={styles.circle} />
        <span className={styles.count}>{count} score profiles synced</span>
      </div>
    );
  };

  renderSlackMessage = () => (
    <div className={styles.right}>
      <div className={styles.circle} />
      <span className={styles.count}>Slack synced</span>
    </div>
  );

  renderExtensionMessage = () => (
    <div className={styles.right}>
      <a
        target="_blank"
        className={styles.externalLink}
        href="https://chrome.google.com/webstore/detail/sherlock/anafhchpaoamodnanlgfnaockjlaplii"
      >
        View in Chrome store
      </a>
    </div>
  );

  renderTopMessage = () => {
    const {
      provider: { name }
    } = this.props;

    return name === 'slack'
      ? this.renderSlackMessage()
      : this.renderScoreCount();
  };

  render() {
    const {
      authorization: { id },
      provider: { name, icon, readableName, description }
    } = this.props;

    const containerClasses = cx(styles.destination, {
      [styles.notClickable]: name === 'sherlock_chrome_extension'
    });

    return (
      <div key={name} onClick={this.handleClick} className={containerClasses}>
        <div className={styles.titleContainer}>
          <div
            className={styles.icon}
            style={{ backgroundImage: `url(${icon})` }}
          />
          {name === 'sherlock_chrome_extension' &&
            this.renderExtensionMessage()}
          {!!id && this.renderTopMessage()}
        </div>
        <div>
          <Title css={{ color: '#000' }}>{readableName}</Title>
          <span className={styles.description}>{description}</span>
        </div>
      </div>
    );
  }
}
