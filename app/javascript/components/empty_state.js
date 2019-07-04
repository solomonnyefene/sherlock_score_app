import PropTypes from 'prop-types';
import React from 'react';
import Icon from 'components/icon';
import Well from 'components/well';

import styles from './empty_state.module.scss';

const EmptyState = ({ icon, headline, description, children }) => {
  return (
    <Well className={styles.container}>
      {icon && (
        <div className={styles.icon}>
          <Icon icon={Icon[icon]} />
        </div>
      )}
      <h3 className={styles.headline}>{headline}</h3>
      <div className={styles.description}>{description}</div>
      <div>{children}</div>
    </Well>
  );
};

EmptyState.propTypes = {
  children: PropTypes.object,
  description: PropTypes.string,
  headline: PropTypes.string,
  icon: PropTypes.string
};

export default EmptyState;
