import React, { useState } from 'react';
import PropTypes from 'prop-types';
import classNames from 'classnames';
import { faChevronRight } from '@fortawesome/pro-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import styles from './collapse.module.scss';

const Collapse = props => {
  const { title, icon, children } = props;
  const [opened, setOpened] = useState(false);

  return (
    <div className={styles.container}>
      <section
        className={classNames(styles.header, {
          [styles['header-opened']]: opened
        })}
      >
        <span
          className={styles.title}
          onClick={() => setOpened(state => !state)}
        >
          <span
            className={classNames(
              { [styles['icon-clicked']]: opened },
              { [styles.icon]: !opened }
            )}
          >
            {icon}
          </span>
          <h4>{title}</h4>
        </span>
      </section>
      {opened && <section className={styles.content}>{children}</section>}
    </div>
  );
};

Collapse.propTypes = {
  title: PropTypes.string.isRequired,
  content: PropTypes.node.isRequired,
  icon: PropTypes.node
};

Collapse.defaultProps = {
  icon: <FontAwesomeIcon icon={faChevronRight} size="fa-sm" />
};

export default Collapse;
