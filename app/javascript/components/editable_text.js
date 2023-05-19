import PropTypes from 'prop-types';
import React, { Component } from 'react';

import Icon from 'components/core/icon';
import s from './editable_text.module.scss';

class EditableText extends Component {
  static propTypes = {
    text: PropTypes.string,
    onChange: PropTypes.func,
    onEnter: PropTypes.func,
    disabled: PropTypes.bool
  };

  state = {
    width: 225
  };

  componentDidMount() {
    this._updateWidth();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.text !== this.props.text) {
      setTimeout(() => {
        this._updateWidth();
      }, 30);
    }
  }

  _onPress(e) {
    const { onEnter, text } = this.props;
    if (e.key === 'Enter') {
      e.target.blur();
      !!onEnter && onEnter(text);
    }
  }

  _updateWidth() {
    const width = this._pre && this._pre.offsetWidth + 32;

    this.setState({ width });
  }

  _updateValue(text) {
    this._updateWidth();
    this.props.onChange(text);
  }

  render() {
    const { text, disabled } = this.props;
    const { width } = this.state;

    return (
      <div className={s.container}>
        <input
          data-testid="input"
          disabled={disabled}
          ref={n => {
            this.input = n;
          }}
          value={text}
          onKeyPress={e => this._onPress(e)}
          onKeyUp={() => this._updateWidth()}
          onChange={e => this._updateValue(e.target.value)}
          style={{ width }}
        />
        {!disabled && (
          <span data-testid="el" className={s.edit} onClick={() => this.input.focus()}>
            <Icon icon={Icon.EDIT} />
          </span>
        )}
        <pre
          ref={pre => {
            this._pre = pre;
          }}
        >
          {text}
        </pre>
      </div>
    );
  }
}

export default EditableText;
