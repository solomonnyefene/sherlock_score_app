import React from 'react';
import PropTypes from 'prop-types';
import noop from 'lodash/noop';
import filter from 'lodash/filter';
import capitalize from 'lodash/capitalize';
import MaterialIcon from 'material-icons-react';

import styles from './details.module.scss';
import { round } from 'util/format';
import ActivationItem from 'features/activation/components/shared/activation_item';

export default class AccountActivation extends React.Component {
  static propTypes = {
    activationRate: PropTypes.number.isRequired,
    conditions: PropTypes.array.isRequired,
    scope: PropTypes.string.isRequired,
    onSettingsClick: PropTypes.func,
  };

  static defaultProps = {
    onSettingsClick: noop,
  };

  state = {
    showConditions: false,
  };

  getConditionsNumbers = () => {
    const {
      conditions,
      activationRate,
    } = this.props;

    const total = conditions.length;
    const completed = filter(conditions, { completed: true }).length;
    const percentage = round(activationRate * 100, 1);

    return {
      total,
      completed,
      percentage,
    };
  };

  toggleShowMore = () => {
    this.setState({ showConditions: !this.state.showConditions });
  };

  render () {
    const {
      showConditions,
    } = this.state;

    const {
      scope,
      conditions,
    } = this.props;

    const {
      total,
      completed,
      percentage,
    } = this.getConditionsNumbers();

    const hasConditions = total > 0;
    const showConditionsText = `${showConditions ? 'Hide' : 'Show'} conditions`;

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.titleContainer}>
            <div>
              <div className={styles.title}>
                {`${capitalize(scope)} activation`}
                <a onClick={this.props.onSettingsClick}>
                  <MaterialIcon icon="settings" size={20} color="#ACACAC" />
                </a>
              </div>
              <div className={styles.subtitle}>
                { `${completed}/${total} conditions` }
              </div>
            </div>
            <div className={styles.percentage}>
              { percentage }
              <span className={styles.percentageSymbol}>%</span>
            </div>
          </div>
          <div className={styles.activationBar}>
            <div  
              className={ styles.fill }
              style={{ width: percentage + '%' }}
            />
          </div>
        </div>
        { showConditions && (
          <div className={styles.activationDetails}>
            {
              conditions.map((condition, index) => (
                <ActivationItem key={index} condition={condition} />
              ))
            }
          </div>
        )}
        {
          hasConditions && (
            <div
              className={styles.showConditions}
              onClick={this.toggleShowMore}
            >
              {showConditionsText}
            </div>
          )
        }
        {
          !hasConditions && (
            <div
              className={styles.showConditions}
              onClick={this.props.onSettingsClick}
            >
              Set Activation criteria
            </div>
          )
        }
      </div>
    );
  };
}
