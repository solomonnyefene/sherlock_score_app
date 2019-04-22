import React from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import { NavLink } from 'react-router-dom';
import isNumber from 'lodash/isNumber';

import styles from './page_header.scss';

const PageHeader = props => {
  const {
    box,
    title,
    actions,
    scoreId,
    showNavigation,
  } = props;

  const links = [
    {
      label: 'Dashboard',
      to: `/scores/${scoreId}/dashboard`,
    },
    {
      label: 'Users',
      to: `/scores/${scoreId}/users`,
    },
    {
      label: 'Accounts',
      to: `/scores/${scoreId}/accounts`,
    },
    {
      label: 'Activity',
      to: `/scores/${scoreId}/activity`,
    },
  ];

  const containerClasses = classnames(styles.container, {
    [styles.box]: box,
  });

  return (
    <div className={containerClasses}>
      <div className={styles.title}>
        <div>{ title }</div>
        <div className={styles.actions}>
          { actions }
        </div>
      </div>
      {showNavigation && (
        <div className={styles.navigation}>
          {links.map(({ label, to }) => (
            <div
              key={`header-link-to-${label}`}
              className={styles.link}
            >
              <NavLink exact to={to} activeClassName={styles.active}>
                { label }
              </NavLink>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

PageHeader.propTypes = {
  title: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.element,
  ]).isRequired,
  box: PropTypes.bool,
  actions: PropTypes.arrayOf(PropTypes.node),
  showNavigation: PropTypes.bool,
  scoreId: (props, propName, componentName) => {
    const {
      scoreId,
      showNavigation,
    } = props;

    if (showNavigation && !scoreId) {
      return new Error(
        `\`${propName}\` prop is needed on \`${componentName}\` when \`showNavigation\` is true.`
      );
    }

    if (showNavigation && !isNumber(scoreId)) {
      return new Error(
        `Invalid \`${propName}\` prop provided to \`${componentName}\` component. Expected \`number\` got \`${typeof scoreId}\`.`
      );
    }
  },
  navigation: PropTypes.arrayOf(PropTypes.shape({
    label: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
    active: PropTypes.bool,
  })),
};

PageHeader.defaultProps = {
  box: false,
  actions: [],
  showNavigation: false,
};

export default PageHeader;
