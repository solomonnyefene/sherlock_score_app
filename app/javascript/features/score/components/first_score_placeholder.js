import React, { Component } from 'react';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';

import styles from './first_score_placeholder.module.scss';
import Button from 'components/core/new_button';

export default class Blank extends Component {
  static propTypes = {
    handleClick: PropTypes.func,
  };

  static defaultProps = {
    handleClick: noop,
  };

  render () {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h1>😄🎉</h1>
          <h2>We've received your data!</h2>
          <p className={styles.message}>
            Let's make your first scoring profile!
          </p>
          <Button
            className={styles.button}
            onClick={this.props.handleClick}
          >
            New score profile
          </Button>
        </div>
      </div>
    );
  };
};
