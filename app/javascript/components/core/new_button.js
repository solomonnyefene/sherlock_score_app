import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';
import { withLinkTo } from 'higher_orders';
import _ from 'underscore';

import styles from './new_button.scss';

const SIZES = [
  'small',
  'medium',
  'large'
];

const THEMES = [
  'primary',
  'mono',
  'black',
  'secondary',
  'tertiary',
  'warning',
  'danger',
  'success',
  'link',
  'linkMuted',
  'legacyPrimary',
  'legacySuccess',
  'legacyLink'
];

/**
 * Renders a sized and themed button
 *
 * @example
 * <NewButton size="large" theme="success">
 *   Button Text
 * </NewButton>
 *
 * @param {object} props
 * @param {string} [props.size=medium]
 * @param {string} [props.theme=primary]
 * @param {boolean} [props.selected=false] - Disables button and gives it active state
 * @param {boolean} [props.fullWidth=false] - Give the button 100% width
 * @param {string} [props.href] - If present renders a link instead of button
 * @param {string} [props.className] - Add extra classes to NewButton
 * @param {object} [props.children] - The body of the button
 * @param {object} [props.passedProps] - Extra props passed to NewButton
 */
const NewButton = ({
  size='medium', theme='primary', selected=false, fullWidth=false, href,
  tooltip, className, children, ...passedProps
}) => {

  const TagName = href ? 'a' : 'button';

  const tooltipAttribute = 'data-title';

  const classes = classNames(styles[theme], styles[size], className, {
    [styles.selected]: selected,
    [styles.fullWidth]: fullWidth,
    [styles.tooltip]: tooltip,
    'kms-tooltip-button': tooltip
  });

  const props = {
    className: classes,
    href,
    [tooltipAttribute]: tooltip,
    disabled: !!selected,
    ...passedProps
  };

  const other = _.omit(props, 'route', 'params');

  return <TagName {...other}>{children}</TagName>;
};

NewButton.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  selected: PropTypes.bool,
  fullWidth: PropTypes.bool,
  href: PropTypes.string,
  route: PropTypes.string,
  params: PropTypes.object,
  size: PropTypes.oneOf(SIZES),
  theme: PropTypes.oneOf(THEMES),
  tooltip: PropTypes.string
};

export default withLinkTo(NewButton);
