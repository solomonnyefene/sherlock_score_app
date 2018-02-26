import PropTypes from 'prop-types';
import React, { Component } from 'react';
import s from './editable_text.scss';

class EditableText extends Component {
  static propTypes = {
    text: PropTypes.string,
    onChange: PropTypes.func
  };

  static defaultProps = {
    text: 'New Title'
  };

  constructor ({ text }) {
    super();

    this.state = {
      text,
      width: 200
    };
  }

  componentDidMount() {
    setTimeout(() => {
      this._updateWidth();
    },30);
  }

  _onPress (e) {
    if (e.key === 'Enter') {
      e.target.blur();
    }
    this._updateWidth();
  }

  _updateWidth () {
    const width = this._pre.offsetWidth + 32;

    this.setState({ width });
  }

  _updateValue (text) {
    this._updateWidth();
    this.setState({ text }, () => this.props.onChange(text));
  }

  render () {
    const { text, width } = this.state;

    return (
      <div className={ s.container }>
        <input
          ref={n => { this.input = n }}
          value={text}
          onKeyPress={e => this._onPress(e)}
          onKeyUp={() => this._updateWidth()}
          onChange={e => this._updateValue(e.target.value)}
          style={{ width }}
        />
        <span
          onClick={() => this.input.focus()}
          className={s.edit}>✎</span>
        <pre ref={pre => {this._pre = pre}}>{text}</pre>
      </div>
    );
  }
}

export default EditableText;
