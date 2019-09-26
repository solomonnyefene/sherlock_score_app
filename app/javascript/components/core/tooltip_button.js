import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import styles from './tooltip_button.module.scss';

/**
 * Renders a circular or square button with a tooltip
 * The tooltip is populated by the title property.
 *
 * @example
 * <TooltipButton title="User Details" shape="square" size="large" theme="transparent">
 *  <i class="fa fa-user"></i>
 * </TooltipButton>
 *
 * @param {object} props
 * @param {string} [props.size=small]
 * @param {string} [props.theme=gray]
 * @param {string} [props.placement=above]
 * @param {string} [props.shape=circle]
 * @param {string} props.title - The text of the tooltip
 * @param {object} [props.children] - The body of the button
 * @param {string} [props.additionalClassNames] - Add classes to TooltipButton
 * @param {object} [props.passedProps] - Extra props passed to button
 */
const TooltipButton = ({
  size = 'small',
  theme = 'gray',
  placement = 'above',
  shape = 'circle',
  title,
  children,
  additionalClassNames,
  element = 'span',
  ...passedProps
}) => {
  const classes = classNames(
    styles.tooltipButton,
    styles[shape],
    styles[size],
    styles[theme],
    styles[placement],
    {
      'kms-button': theme !== 'text',
      [additionalClassNames]: !!additionalClassNames
    }
  );

  const props = {
    'data-title': title,
    className: classes,
    ...passedProps
  };

  return React.createElement(element, props, children);
};

TooltipButton.propTypes = {
  title: PropTypes.string.isRequired,
  additionalClassNames: PropTypes.string,
  children: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  theme: PropTypes.oneOf(['gray', 'black', 'transparent', 'none', 'text']),
  placement: PropTypes.oneOf(['above', 'below', 'below-left', 'left', 'right']),
  shape: PropTypes.oneOf(['circle', 'square']),
  size: PropTypes.oneOf(['minimal', 'small', 'large', 'auto']),
  element: PropTypes.string
};

TooltipButton.displayName = 'TooltipButton';

export default TooltipButton;
