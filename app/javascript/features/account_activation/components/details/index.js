import React from 'react';
import PropTypes from 'prop-types';
import filter from 'lodash/filter';
import MaterialIcon from 'material-icons-react';
import { withRouter } from 'react-router-dom';

import styles from './details.scss';
import ActivationItem from 'features/account_activation/components/shared/activation_item';

@withRouter
export default class AccountActivation extends React.Component {
  static propTypes = {
    conditions: PropTypes.array.isRequired,
  };

  state = {
    showConditions: false,
  };

  getConditionsNumbers = () => {
    const { conditions } = this.props;

    const total = conditions.length;
    const completed = filter(conditions, { completed: true }).length;
    const percentage = (completed / total) * 100;

    return {
      total,
      completed,
      percentage,
    };
  };

  toggleShowMore = () => {
    this.setState({ showConditions: !this.state.showConditions });
  };

  handleAccountActivation = () => {
    const { history } = this.props;

    history.push(`/account-activation`);
  };

  render () {
    const { conditions } = this.props;
    const { showConditions } = this.state;

    const {
      total,
      completed,
      percentage,
    } = this.getConditionsNumbers();
    const showConditionsText = `${showConditions ? 'Hide' : 'Show'} conditions`;

    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <div className={styles.titleContainer}>
            <div>
              <div className={styles.title}>
                Account activation
                <a onClick={this.handleAccountActivation}>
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
        <div
          className={styles.showConditions}
          onClick={this.toggleShowMore}
        >
          {showConditionsText}
        </div>
      </div>
    );
  };
}
