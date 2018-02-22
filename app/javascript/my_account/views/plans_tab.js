import React, { Component } from 'react';
import styles from './tabs.scss';
import ButtonGroup from 'components/core/button_group';

const OPTIONS = [
  { key: 'monthly', name: 'Monthly' },
  { key: 'annually', name: 'Annually' },
];

const TILES = [
  {
    key: 'sherlock',
    name: 'Sherlock',
    cost: '$599',
    period: 'month',
    features: [
      '10,000 active users',
      '3 scoring profiles',
      '20 seats',
      '20 custom populations',
      'Account based scoring'
    ]
  },
  {
    key: 'detective',
    name: 'Detective',
    cost: '$199',
    period: 'month',
    features: [
      '2,500 active users',
      '2 scoring profiles',
      '10 seats',
      '10 custom populations',
      'Account based scoring'
    ]
  },
  {
    key: 'apprentice',
    name: 'Apprentice',
    cost: '$129',
    period: 'month',
    features: [
      '1,000 active users',
      '1 scoring profiles',
      '3 seats',
      '3 custom populations',
      <span>&nbsp;</span>
    ]
  }
];

class PlansTab extends Component {
  state = {
    selected: OPTIONS[0]
  };

  _renderTile ({ name, cost, features, period }) {
    return (
      <li className={styles.tile}>
        <p className={styles.planName}>{name}</p>
        <h2 className={styles.price}>{cost}</h2>
        <h2 className={styles.tiny}>per {period}</h2>
        <ul className={styles.features}>
          {features.map(feature => (
            <li className={styles.feature}>{feature}</li>
          ))}
          <li>
            <button
              className={styles.primaryButton}
              onClick={() => this._upgrade(name)}
            >
              Choose plan
            </button>
          </li>
        </ul>
      </li>
    );
  }

  render () {
    const { selected } = this.state;

    return(
      <div className={styles.container}>
        <div className={styles.center}>
          <h2 className={styles.header}>Plans</h2>
          <ButtonGroup
            type='toggle'
            buttonSize='medium'
            options={OPTIONS}
            selected={selected.key}
            onClick={newValue => this.setState({ selected: newValue })}
          />
          <ul className={styles.tiles}>
            {TILES.map(this._renderTile)}
          </ul>
        </div>
      </div>
    )
  }
}

export default PlansTab;
