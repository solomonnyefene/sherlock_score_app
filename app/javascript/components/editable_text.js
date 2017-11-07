import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './editable_text.scss';

class EditableText extends Component {
  static propTypes = {
    text: PropTypes.string
  };

  static defaultProps = {
    text: 'Active Users'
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
    },10);
  }

  _onPress (e) {
    if (e.key === 'Enter') {
      e.target.blur();
    }
    this._updateWidth();
  }

  _updateWidth () {
    const width = this._pre.offsetWidth + 90;

    this.setState({ width });
  }

  _updateValue (text) {
    this._updateWidth();
    this.setState({ text });
  }

  render () {
    const { text, width } = this.state;

    return (
      <div className={ styles.container }>
        <input
          value={text}
          onKeyPress={e => this._onPress(e)}
          onKeyUp={() => this._updateWidth()}
          onChange={e => this._updateValue(e.target.value)}
          style={{ width }}
        />
        <span>Edit name</span>
        <pre ref={pre => {this._pre = pre}}>{text}</pre>
      </div>
    );
  }
}

export default EditableText;
