import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import AutosizeInput from 'react-input-autosize';

import Badger from 'components/badge';
import Icon from 'components/core/icon';
import styles from './page_title.module.scss';

export const BADGE_TYPES =
{
  active: 'active',
  inactive: 'inactive',
  inverted: 'inverted',
}

export const Badge = props => {
  const {
    text,
    type,
    style,
    className,
  } = props;

  const badgeStyle = classnames(
    styles.badge,
    styles[type],
    className,
  );

  return (
    <span
      key={text}
      style={style}
      className={badgeStyle}
      { ...props }
    >
      { text }
    </span>
  );
};

class PageTitle extends Component {
  static propTypes = {
    value: PropTypes.string,
    onEnter: PropTypes.func,
    onChange: PropTypes.func,
    editable: PropTypes.bool,
    clickable: PropTypes.bool,
    small: PropTypes.bool,
    badges: PropTypes.arrayOf(PropTypes.shape({
      text: PropTypes.string.isRequired,
      type: PropTypes.oneOf(Object.keys(BADGE_TYPES)),
      style: PropTypes.object,
      className: PropTypes.string,
    })),
  };

  static defaultProps = {
    value: '',
    onEnter: noop,
    onChange: noop,
    editable: false,
    clickable: false,
    small: false,
    badges: [],
  };

  constructor (props) {
    super(props);

    this.inputRef = React.createRef();    
  }

  onKeyPress = e => {
    if (e.key === 'Enter') {
      e.target.blur();
      this.props.onEnter(this.props.value);
      e.preventDefault();
    }
  };

  onClickEdit = () => {
    this.inputRef.current.focus();
  };

  updateValue = text => {
    this.props.onChange(text);
  };

  renderInput = () => {
    const {
      small,
      editable,
      clickable,
      value,
    } = this.props;

    const style = {
      fontSize: parseInt(styles.inputFontSize),
    };

    const inputClasses = classnames(styles.title, {
      [styles.small]: small,
      [styles.clickable]: clickable,
      [styles.editable]: editable,
    });

    return (
      <AutosizeInput
        value={value}
        style={style}
        className={inputClasses}
        ref={this.inputRef}
        disabled={!editable}
        placeholder={this.props.placeholder}
        onKeyPress={this.onKeyPress}
        onChange={event => this.updateValue(event.target.value)}
      />
    );
  };

  renderEdit = () => {
    const {
      editable,
    } = this.props;

    if (!editable) {
      return null;
    }

    return (
      <div
        className={styles.edit}
        onClick={this.onClickEdit}
      >
        <Icon icon={Icon.EDIT} />
      </div>
    );
  };

  

  renderBadges = () => {
    const {
      badges,
    } = this.props;

    if (!badges.length) {
      return null;
    }

    return (
      <div className={styles.bagdesContainer}>
        { badges.map((props, index) => (
          <Badger key={index} {...props}>
            {props.text}
          </Badger>
        ))}
      </div>
    );
  };

  render () {
    const {
      badges,
      editable,
    } = this.props;

    const hasBadges = Boolean(badges.length);

    return (
      <div className={styles.container}>
        { this.renderInput() }
        { (editable || hasBadges) && (
          <div className={styles.extraContainer}>
            { this.renderEdit() }
            { this.renderBadges() }
          </div>
        )}
      </div>
    );
  }
}

export default PageTitle;
