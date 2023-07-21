import PropTypes from 'prop-types';
import React from 'react';
import classnames from 'classnames';
import isNumber from 'lodash/isNumber';
import { NavLink } from 'react-router-dom';

import styles from './page_header.module.scss';

const PageHeader = ({
  actions,
  className,
  links,
  scoreId,
  showNavigation,
  title,
  navbar,
}) => {
  const user = window.Score.user;
  const getLinks = () => {

    let _links = [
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
        label: 'Activation',
        to: `/scores/${scoreId}/activation`,
      },
      {
        label: 'Events',
        to: `/scores/${scoreId}/events`,
      },
    ]
    
    if (user.features.home_feed) {
      _links.unshift({
        label:'Home',
        to: `/scores/${scoreId}/home`
      });
    }

    return (
      links || _links
    );
  };

  const containerClasses = classnames(styles.container, className);

  return (
    <div className={containerClasses}>
      <div className={styles.title}>
        <div>{title}</div>
        <div className={styles.actions}>
          {actions.map((action, index) => (
            <React.Fragment key={`action-${index}`}>{action}</React.Fragment>
          ))}
        </div>
      </div>
      {navbar && navbar}
      {showNavigation && (
        <div className={styles.navigation}>
          {getLinks().map(({ label, to }) => (
            <div key={`header-link-to-${label}`} className={styles.link}>
              <NavLink exact to={to} activeClassName={styles.active}>
                {label}
              </NavLink>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

PageHeader.propTypes = {
  actions: PropTypes.arrayOf(PropTypes.node),
  box: PropTypes.bool,
  className: PropTypes.string,
  scoreId: (props, propName, componentName) => {
    const { scoreId, showNavigation } = props;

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
  showNavigation: PropTypes.bool,
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.element]).isRequired,
};

PageHeader.defaultProps = {
  actions: [],
  box: false,
  className: '',
  showNavigation: false,
};

export default PageHeader;
