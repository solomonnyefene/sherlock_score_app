import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';

import Icon from 'components/core/icon';
import styles from './page_title.scss';

const BASE_WIDTH = 250;
const BADGE_TYPES = ['active', 'inactive'];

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

    this.state = {
      width: BASE_WIDTH,
    };

    this.updateWidth(props.text);
    this.inputRef = React.createRef();    
  }

  onKeyPress = e => {
    const {
      text,
      onEnter,
    } = this.props;

    if (e.key === 'Enter') {
      e.target.blur();
      onEnter(text);
    }
  };

  onClickEdit = () => {
    this.inputRef.current.focus();
  };

  updateWidth = text => {
    const newWidth = text.length * 10.5;
    const width = newWidth > BASE_WIDTH ? newWidth : BASE_WIDTH;
    
    this.setState(prevState => {
      return {
        ...prevState,
        width,
      };
    });
  };

  updateValue = text => {
    const {
      onChange,
    } = this.props;

    this.updateWidth(text);
    onChange(text);
  };

  renderInput = () => {
    const {
      width,
    } = this.state;

    const {
      text,
      small,
      editable,
    } = this.props;

    const style = {
      width,
    };

    if (small) {
      style.fontSize = '16px';
    }

    return (
      <input
        value={text}
        style={style}
        className={styles.title}
        ref={this.inputRef}
        disabled={!editable}
        onKeyPress={this.onKeyPress}
        onChange={e => this.updateValue(e.target.value)}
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
      {
        [styles.active]: type === 'active',
        [styles.inactive]: type === 'inactive',
      }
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
