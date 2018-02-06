import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Select from 'components/core/select';
import PageHeader from 'views/page_header';
import BackboneConnections from 'higher_orders/backbone_connections';

import styles from './header.scss';

const OPTIONS = [
  { key: 7, name: '7' },
  { key: 14, name: '14' },
  { key: 30, name: '30' }
];

class ScoreSlideoutHeader extends Component {
  static propTypes = {
    config: PropTypes.object.isRequired
  };

  _select ({ key }) {
    const { config } = this.props;

    config.setLookbackInDays(key);
  }

  _renderLookback () {
    const { config } = this.props;

    return (
      <div>
        <div className="select-container">
          <Select
            options={OPTIONS}
            containerClass={styles.lookbackContainer}
            className={styles.lookback}
            onChange={e => this._select(e)}
            value={config.getLookbackInDays()}
          />
        </div>
        <span className={styles.label}>day engagement score</span>
      </div>
    );
  }

  render () {
    const { config } = this.props;
    const selectClasses = classNames(styles.lookback, 'select-container');

    return (
      <div className={styles.header}>
        <h3>Configure Score</h3>
        <div>
          <div className={styles.selectBox}>
            <Select
              options={OPTIONS}
              containerClass={styles.lookbackContainer}
              className={selectClasses}
              onChange={e => this._select(e)}
              value={config.getLookbackInDays()}
            />
            <span className={styles.label}>day engagement score</span>
          </div>
        </div>
      </div>
    );
  }
}

export default BackboneConnections([
  { propName: 'config', props: ['lookback'] }
], ScoreSlideoutHeader);
