import PropTypes from 'prop-types';
import React, { Component } from 'react';
import TextInput from 'components/core/text_input';
import styles from './tabs.module.scss';

class Field extends Component {
  state = {
    isEditing: false,
    inputValue: null
  };

  static propTypes = {
    field: PropTypes.string,
    value: PropTypes.string.isRequired,
    isEditable: PropTypes.bool,
    onClick: PropTypes.func,
    onSave: PropTypes.func
  };

  _handleClick () {
    const { onClick } = this.props;

    if (onClick) {
      onClick();
    } else {
      this._edit();
    }
  }

  _edit () {
    this.setState({ isEditing: true });
  }

  _save () {
    const { onSave } = this.props;
    const { inputValue } = this.state;

    onSave(inputValue);
    this.setState({ isEditing: false, inputValue: null });
  }

  _renderInput () {
    return (
      <form onSubmit={() => this._save()}>
        <TextInput
          onChange={inputValue => this.setState({ inputValue })}
          onSubmit={() => this._save()}
        />
        <input type="submit" value="Save" />
      </form>
    );
  }

  render () {
    const { field, value, isEditable, onSave } = this.props;
    const { isEditing } = this.state;

    return (
      <li>
        {field && <span className={styles.field}>{field}</span>}
        <span className={styles.value}>{value}</span>
        {isEditable && (
          <span
            className={styles.change}
            onClick={() => this._handleClick()}
          >
            change
          </span>
        )}
        {isEditing && this._renderInput()}
      </li>
    );
  }
}

export default Field;
