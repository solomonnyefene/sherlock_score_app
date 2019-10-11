import PropTypes from 'prop-types';
import React from 'react';
import classnames from 'classnames';
import isNumber from 'lodash/isNumber';
import { NavLink } from 'react-router-dom';

import styles from './page_header.module.scss';
import { UserContext } from '../index';

const PageHeaderWithUser = props => (
  <UserContext.Consumer>
    {user => (
      <PageHeader
        hasActivationDetails={user.features.activation_details}
        {...{ ...props }}
      />
    )}
  </UserContext.Consumer>
);

const PageHeader = ({
  box,
  hasActivationDetails = false,
  title,
  actions,
  className,
  scoreId,
  showNavigation
}) => {
  const links = [
    {
      label: 'Dashboard',
      to: `/scores/${scoreId}/dashboard`
    },
    {
      label: 'Users',
      to: `/scores/${scoreId}/users`
    },
    {
      label: 'Accounts',
      to: `/scores/${scoreId}/accounts`
    }
  ];
  if (hasActivationDetails) {
    links.push({
      label: 'Activation',
      to: `/scores/${scoreId}/activation`
    });
  }
  links.push({
    label: 'Events',
    to: `/scores/${scoreId}/events`
  });

  const containerClasses = classnames(styles.container, className, {
    [styles.box]: box
  });

  return (
    <div className={containerClasses}>
      <div className={styles.title}>
        <div>{title}</div>
        <div className={styles.actions}>{actions}</div>
      </div>
      {showNavigation && (
        <div className={styles.navigation}>
          {links.map(({ label, to }) => (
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
  title: PropTypes.oneOfType([PropTypes.string, PropTypes.element]).isRequired,
  box: PropTypes.bool,
  actions: PropTypes.arrayOf(PropTypes.node),
  className: PropTypes.string,
  showNavigation: PropTypes.bool,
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
  }
};

PageHeader.defaultProps = {
  box: false,
  actions: [],
  className: '',
  showNavigation: false
};

export default PageHeaderWithUser;
