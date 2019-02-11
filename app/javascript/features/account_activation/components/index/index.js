import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { PropTypes as MobxTypes } from 'mobx-react';
import cx from 'classnames';

import styles from './index.scss';
import Heading from 'components/layout/heading';
import ExpressionTree from 'features/filters/containers/expression_tree';
import Help from 'features/account_activation/components/index/help';

export default class AccountActivation extends React.Component {
  static propTypes = {
    loading: PropTypes.bool,
    conditions: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {
    loading: false,
  };

  renderHeading = () => {
    return (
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
    );
  };

  renderHeader = () => {
    return (
      <p className={styles.message}>
        What conditions should an account meet to be considered an
        <span className={styles.bold}>
          {' activated account'}
        </span>
        ?
      </p>
    );
  };

  renderConditions = () => {
    const {
      conditions,
    } = this.props;

    return (
      <div className={styles.conditions}>
        <ExpressionTree
          editable
          scope='group'
          expressionTree={conditions}
          onUpdate={() => {}}
          options={{
            scope: 'group',
            allowDelete: true,
            operandSteps: true,
            listHeader: this.renderHeader,
          }}
        />
      </div>
    );
  };

  render () {
    return (
      <Fragment>
        { this.renderHeading() }
        <div className={styles.content}>
          { this.renderConditions() }
          <Help />
        </div>
      </Fragment>
    );
  };
}
