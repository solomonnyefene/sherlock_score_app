import React, { Component } from 'react';
import Toggle from 'react-toggle';
import styles from './score.module.scss';
import { get } from 'lodash'

class Score extends Component {
  createOrUpdateConnection = ({ active, config }) => {
    const { authorization, connection, score, refetch, productId } = this.props;

    const method = !!connection ? 'PUT' : 'POST';

    fetch(
      `/products/${productId}/scores/${score.id}/connection_authorizations/${
        authorization.integration
      }/connections/${!!connection ? connection.id : ''}`,
      {
        method,
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          active,
          config: config || (connection && connection.config) || {}
        })
      }
    )
      .then(r => r.json())
      .then(refetch)
      .catch(e => {
        console.error(e);
        alert(e.message);
      });
  };

  onToggle = e => this.createOrUpdateConnection({ active: e.target.checked });

  render() {
    const { connection, score } = this.props;

    const active = !!connection ? connection.active : false;

    const isSegment = get(connection, 'integration') === 'segment'
    const writeKey = get(connection, 'config.write_key')

    return (
      <div className={styles.score}>
        <div className={styles.header}>
          <h2>{score.name}</h2>
          <Toggle
            className={styles.toggle}
            checked={active}
            onChange={this.onToggle}
          />
        </div>
        {isSegment && writeKey && (
          <div className={styles.writeKey}>
            <div><b>Write key: </b><pre className="inline-block">{writeKey}</pre></div>
            <span className="font-bold block mt-2 text-gray-500 text-xs uppercase">
              This write key will override the write key configured at the top of this section.
            </span>
          </div>
        )}
      </div>
    );
  }
}

export default Score;
