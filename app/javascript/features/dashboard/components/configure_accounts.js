import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Button from 'components/button';
import styles from './configure_accounts.module.scss';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore'
};

@injectStores(stores)
export default class ConfigureAccounts extends React.Component {
  static propTypes = {
    className: PropTypes.string
  };

  render() {
    const { className, scoresStore } = this.props;
    const scoreId = scoresStore.currentScoreId;

    return (
      <div className={classnames(styles.container, className)}>
        <div className={styles.image}>
          <FontAwesomeIcon icon="building" />
        </div>
        <div className={styles.title}>
          See your most (and least) engaged accounts
        </div>
        <div className={styles.subtitle}>
          Get started by mapping the properties where your account data is
          stored.
        </div>
        <div className={styles.save}>
          <Button
            to={{
              pathname: `/scores/${scoreId}/accounts`,
              state: { configureAccounts: true }
            }}
          >
            Configure account mapping
          </Button>
        </div>
        <div className={styles.help}>
          (You can change your settings anytime)
        </div>
      </div>
    );
  }
}
