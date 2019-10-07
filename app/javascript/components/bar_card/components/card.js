import React from 'react';
import PropTypes from 'prop-types';

import Bar from './bar';
import Humanize from 'features/humanize/containers/humanize';
import styles from './card.module.scss';

const Card = ({ data: { percentage, info }, scope, style }) => (
  <div className={styles.container} style={style}>
    <div className={styles['info-container']}>
      <Humanize type="operand" value={info} scope={scope} />
      <section className={styles['percentage-container']}>
        <p className={styles.percentage}>{percentage}</p>
        <p className={styles['percentage-text']}>Passed</p>
      </section>
    </div>
    <Bar width={percentage} />
  </div>
);

Card.propTypes = {
  data: PropTypes.objectOf(
    PropTypes.shape({
      percentage: PropTypes.string,
      info: PropTypes.object
    })
  ).isRequired
};

export default Card;
