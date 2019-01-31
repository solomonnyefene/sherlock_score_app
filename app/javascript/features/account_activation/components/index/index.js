import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import cx from 'classnames';

import styles from './index.scss';
import Heading from 'components/layout/heading';
import AddCondition from 'features/filters/components/edit/add_condition';
import Condition from 'features/account_activation/components/index/condition';
import ActivationItem from 'features/account_activation/components/shared/activation_item';

const STEPS = [
  true,
  true,
  true,
  false,
];

export default class AccountActivation extends React.Component {
  static propTypes = {
    conditions: PropTypes.array.isRequired,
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

  renderSteps = (isChecked, index) => {
    const condition = {
      completed: isChecked,
      title: (
        <div
          style={{
            width: '100%',
            margin: '5px 0',
          }}
          className={styles.emptyBar}
        />
      )
    };

    return <ActivationItem key={index} condition={condition} />
  };

  renderHelperBox = () => {
    return (
      <div className={styles.helpContainer}>
        <div className={styles.title}>
          How it works
        </div>
        <div className={styles.subtitle}>
          Each account's activation percentage ranges
          from 0-100% based on number of conditions met.
        </div>
        <div className={styles.exampleBox}>
          <div className={styles.accountDetails}>
            <div className={styles.avatar} />
            <div className={styles.emptyBar} />
          </div>
          <div className={styles.detailsContainer}>
            <div className={styles.activationContainer}>
              <div className={styles.activation}>
                Activation
                <div
                  style={{ width: '50px' }}
                  className={styles.emptyBar}
                />
              </div>
              <div className={styles.progress}>
                <div
                  style={{ width: '100%' }}
                  className={styles.emptyBar}
                >
                  <div className={styles.fill} />
                </div>
              </div>
            </div>
            <div className={styles.steps}>
              {
                STEPS.map((isChecked, index) => (
                  this.renderSteps(isChecked, index)
                ))
              }
            </div>
          </div>
        </div>
        <div className={styles.subtitle}>
          Account activation will appear on each account's
          profile and can be sent to your connections.
        </div>
      </div>
    );
  };

  renderMessage = () => {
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

  renderCondition = (condition, index) => {
    return (
      <div key={index} className={styles.condition}>
        <Condition condition={condition} />
      </div>
    );
  };

  renderAddCondition = () => {
    return (
      <div className={styles.addCondition}>
        <AddCondition
          editable
          onClick={() => {}}
        />
      </div>
    );
  };

  render () {
    const { conditions } = this.props;

    return (
      <Fragment>
        { this.renderHeading() }
        <div className={styles.content}>
          <div className={styles.conditions}>
            { this.renderMessage() }
            <div className={styles.conditionsList}>
              { conditions.map(this.renderCondition) }
            </div>
            { this.renderAddCondition() }
          </div>
          { this.renderHelperBox() }
        </div>
      </Fragment>
    );
  };
}
