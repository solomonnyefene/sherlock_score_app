import React, { Component } from "react";
import { observer, PropTypes as MobxTypes } from "mobx-react";
import { withRouter } from 'react-router-dom';
import { groupBy } from "lodash";

import styles from "./destination.module.scss";
import { injectStores } from "lib/stores";

const stores = {
  scoresStore: "scoresStore"
};

@withRouter
@injectStores(stores)
@observer
export default class Destination extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired
  };

  onConnectClick = e => {
    e.preventDefault();

    const { name } = this.props.provider;
    window.location = `/destinations/auth/${name}`;
  };

  onConfigureClick = e => {
    e.preventDefault();

    const {
      history,
      authorization: { id, integration },
      scoresStore: { currentScoreId }
    } = this.props;

    if (id) {
      history.push(
        `/scores/${currentScoreId}/destinations/${integration}`
      );
    }
  };

  handleClick = (e) => {
    const {
      authorization: { id },
    } = this.props;

    return !!id ? this.onConfigureClick(e) : this.onConnectClick(e);
  };

  renderScoreCount = () => {
    const { connections } = this.props.authorization;
    const activeConnections = connections.filter(c => c.active);
    const connectionsByScore = groupBy(activeConnections, "score_id");
    const count = Object.keys(connectionsByScore).length;

    return (
      <div className={styles.right}>
        <div className={styles.circle} />
        <span className={styles.count}>{count} score profiles synced</span>
      </div>
    );
  };

  render() {
    const {
      authorization: { id },
      provider: { name, icon, readableName, description }
    } = this.props;

    return (
      <div
        key={name}
        onClick={this.handleClick}
        className={styles.destination}
      >
        <div className={styles.titleContainer}>
          <div
            className={styles.icon}
            style={{ backgroundImage: `url(${icon})` }}
          />
          {!!id && this.renderScoreCount()}
        </div>
        <div>
          <h1 className={styles.name}>{readableName}</h1>
          <span className={styles.description}>{description}</span>
        </div>
      </div>
    );
  }
}
