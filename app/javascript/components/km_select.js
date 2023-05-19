import classNames from 'classnames';
import PropTypes from 'prop-types';
import React, { Component } from 'react';
import MaterialIcon from 'material-icons-react';
import { chain, result, omit } from 'underscore';

import styles from './km_select.module.scss';

class Select extends Component {
  static propTypes = {
    containerClass: PropTypes.string,
    options: PropTypes.array.isRequired,
    useGroup: PropTypes.bool,
    onChange: PropTypes.func,
    defaultLabel: PropTypes.node
  };

  static defaultProps = {
    containerClass: 'select-container'
  };

  _findOption(key) {
    let { options, useGroups } = this.props;

    if (useGroups) {
      options = chain(options)
        .pluck('options')
        .flatten()
        .value();
    }

    return options.find(option => String(result(option, 'key')) === key);
  }

  _selectionChanged({ target }) {
    const option = this._findOption(target.value);

    if (option) {
      this.setSelectedItem(option);
    }
  }

  setSelectedItem(item) {
    const { onChange } = this.props;
    this.selectedItem = item;

    if (onChange) {
      onChange(item);
    }
  }

  clearSelection() {
    this._setSelection(null);
  }

  _renderOptGroups() {
    const { options } = this.props;

    return options.map(group => (
      <optgroup key={`group_${group.name}`} label={group.name}>
        {this._renderOptions(group.options)}
      </optgroup>
    ));
  }

  _renderOptions(options) {
    return options.map(option => (
      <option key={result(option, 'key')} value={result(option, 'key')}>
        {result(option, 'name')}
      </option>
    ));
  }

  render() {
    const { containerClass, defaultLabel, options, useGroups } = this.props;
    const selectProps = omit(
      this.props,
      'defaultLabel',
      'options',
      'containerClass'
    );

    return (
      <div className={classNames('core-select', containerClass)}>
        <select
          data-testid="select-el"
          {...selectProps}
          onChange={e => this._selectionChanged(e)}
          className={styles.select}
        >
          {defaultLabel && <option value="">{defaultLabel}</option>}
          {useGroups ? this._renderOptGroups() : this._renderOptions(options)}
        </select>
        <span className={styles.arrow}>
          <MaterialIcon icon="arrow_drop_down" size={22} />
        </span>
      </div>
    );
  }
}

export default Select;
