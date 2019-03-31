import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import AutosizeInput from 'react-input-autosize';

import Icon from 'components/core/icon';
import styles from './page_title.scss';

const BADGE_TYPES = ['active', 'inactive', 'inverted'];

class PageTitle extends Component {
  static propTypes = {
    text: PropTypes.string,
    onEnter: PropTypes.func,
    onChange: PropTypes.func,
    editable: PropTypes.bool,
    small: PropTypes.bool,
    badges: PropTypes.arrayOf(PropTypes.shape({
      text: PropTypes.string.isRequired,
      type: PropTypes.oneOf(BADGE_TYPES),
      style: PropTypes.object,
    })),
  };

  static defaultProps = {
    text: '',
    onEnter: noop,
    onChange: noop,
    editable: false,
    small: false,
    badges: [],
  };

  constructor (props) {
    super(props);

    this.state = { text: this.props.text };

    this.inputRef = React.createRef();    
  }

  onKeyPress = e => {
    if (e.key === 'Enter') {
      e.target.blur();
      this.props.onEnter(this.state.text);
    }
  };

  onClickEdit = () => {
    this.inputRef.current.focus();
  };

  updateValue = text => {
    this.setState({ text });
  };

  renderInput = () => {
    const { text } = this.state;

    const {
      small,
      editable,
    } = this.props;

    const style = {
      fontSize: parseInt(styles.inputFontSize)
    };

    if (small) {
      style.fontSize = '16px';
    }

    return (
      <AutosizeInput
        value={text}
        style={style}
        className={styles.title}
        ref={this.inputRef}
        disabled={!editable}
        placeholder={this.props.placeholder}
        // onKeyPress={this.onKeyPress}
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

  renderBadge = badge => {
    const {
      text,
      type,
      style,
    } = badge;

    const badgeStyle = classnames(
      styles.badge,
      styles[type],
    );

    return (
      <span
        key={text}
        style={style}
        className={badgeStyle}
      >
        { text }
      </span>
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
        { badges.map(this.renderBadge) }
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
