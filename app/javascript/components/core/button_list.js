import PropTypes from 'prop-types';
import React, { Children } from 'react';
import classNames from 'classnames';
import styles from './button_list.scss';

/**
 * Renders a horizontal or vertical list of buttons
 *
 * @param {boolean} vertical=false - show the list of buttons vertically
 * @param {number} distance=10 - sets the margin between buttons
 * @param {string} [className] - Add extra classes to NewButton
 * @param {React.Children} children
 */
const ButtonList = ({ vertical=false, distance=10, className, children }) => {

  const listClass = classNames(className, {
    [styles.listVertical]: vertical,
    [styles.list]: !vertical
  });

  const flattenedChildren = Children.toArray(children);
  const numChildren = flattenedChildren.length;

  const mapped = Children.map(flattenedChildren, (child, i) => {
    if (i === numChildren - 1) {
      distance = 0;
    }
    const distanceStyle = vertical ? { marginBottom: distance } : { marginRight: distance };
    return <li style={distanceStyle}>{child}</li>;
  });

  return <ul className={listClass}>{mapped}</ul>;
};

ButtonList.propTypes = {
  vertical: PropTypes.bool,
  distance: PropTypes.number,
  className: PropTypes.string,
  children: PropTypes.node
};

export default ButtonList;
