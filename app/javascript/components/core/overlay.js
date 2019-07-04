import PropTypes from 'prop-types';
import React from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';

import styles from './overlay.module.scss';

const TYPES = [
  'absolute',
  'fixed'
];

const Overlay = ({ type, className, onClick }) => (
  <div
    className={classNames(className, styles[type], styles.overlay)}
    onClick={onClick}
  />
);

Overlay.propTypes = {
  type: PropTypes.oneOf(TYPES),
  onClick: PropTypes.func.isRequired
};

Overlay.defaultProps = {
  type: 'absolute',
  onClick: noop
};

Overlay.displayName = 'Overlay';

export default Overlay;
