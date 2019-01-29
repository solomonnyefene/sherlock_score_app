import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import styles from './index.scss';
import Heading from 'components/layout/heading';
import ActivationItem from 'features/account_activation/components/details/activation_item';

export default class AccountActivation extends React.Component {
  static propTypes = {
    conditions: PropTypes.array.isRequired,
  };

  render () {
    const { conditions } = this.props;

    return (
      <Fragment>
        <Heading>
          Account activation settings
          <div className={styles.buttonsContainer}>
            <a
              className={cx(styles.button, styles.cancel)}
              onClick={this.closeSettings}
            >
              Cancel
            </a>
            <a
              className={cx(styles.button, styles.save)}
              onClick={this.closeSettings}
            >
              Save settings
            </a>
          </div>
        </Heading>
      </Fragment>
    );
  };
}
