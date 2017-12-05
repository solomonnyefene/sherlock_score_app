import PropTypes from 'prop-types';
import classNames from 'classnames';
import React from 'react';
import Gravatar from 'react-gravatar';

import styles from './avatar.scss';

const Avatar = ({ email, className }) => {
  const classes = classNames(className, styles.container);

  return (
    <div className={classes}>
      <Gravatar size={35} email={email} default='blank' className={styles.avatar} />
    </div>
  );
};

Avatar.propTypes = {
  email: PropTypes.string,
  className: PropTypes.string
};

export default Avatar;
