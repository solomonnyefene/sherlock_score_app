import PropTypes from 'prop-types';
import classNames from 'classnames';
import $ from 'jquery';
import { omit, result, noop } from 'underscore';
import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import Popup from './popup';
import Icon from './icon';
import PickerList from './picker_list';

import styles from './picker.scss';

class Picker extends Component {
  static propTypes = {
    labelField: PropTypes.string.isRequired,
    multiple: PropTypes.bool.isRequired,
    multipleLimit: PropTypes.number,
    containerClass: PropTypes.string,
    filterSet: PropTypes.string,
    disabled: PropTypes.bool,
    small: PropTypes.bool,
    selectedItems: PropTypes.array,
    selectedItem: PropTypes.oneOfType([
      PropTypes.object,
      PropTypes.string
    ]),
    onCancel: PropTypes.func.isRequired,
    onUpdate: PropTypes.func.isRequired
  };

  static defaultProps = {
    labelField: 'name',
    containerClass: 'picker--container',
    multiple: false,
    onCancel: noop,
    onUpdate: noop
  };

  componentDidMount () {
    const node = ReactDOM.findDOMNode(this);
    this.$el = $(node);
  }

  componentDidUpdate (nextProps) {
    const { filterSet } = this.props;

    if (filterSet !== nextProps.filterSet) {
      this._resetPickerList();
    }
  }

  toggle (event) {
    if (!this.props.disabled) {
      this.popup.toggle(event);
    }
  }

  open () {
    this.popup.open();
  }

  onOpen () {
    this.$el.addClass('opened');
    this.picker.onOpen();
  }

  close () {
    this.picker.close();
    this.popup.close();
  }

  onClose () {
    this.$el.removeClass('opened');
    this.picker.onClose();
  }

  _getItemLabel (item) {
    return result(item, this.props.labelField);
  }

  _resetPickerList () {
    this.picker.resetSearch();
  }

  _renderPopup () {
    const { children, disabled, multiple, onCancel, onUpdate } = this.props;

    return (
      <Popup disabled={disabled}
        className="picker-popup"
        ref={el => this.popup = el}
        onOpen={() => this.onOpen()}
        onClose={() => this.onClose()}
      >
        {children}
        <PickerList {...omit(this.props, 'small')}
          ref={el => this.picker = el}
          onSelectResult={() => {
            !multiple && this.close();
          }}
          onCancel={() => {
            onCancel();
            this.close();
          }}
          onUpdate={() => {
            onUpdate();
            this.close();
          }}
        />
      </Popup>
    );
  }

  render () {
    const { small, containerClass, selectedItem, multiple } = this.props;

    const labelClasses = classNames('focus--anchor', 'picker-label', {
      small,
      'picker-label-multiple': multiple
    });
    const containerClasses = classNames('picker', containerClass, {
      'picker-multiple': multiple
    });

    return (
      <div className={containerClasses}>
        <label onClick={e => this.toggle(e)} className={classNames(labelClasses)}>
          <span>{PickerList.renderItemName(selectedItem, this.props)}</span>
        </label>
        {this._renderPopup()}
        <Icon className={styles.pickerChevron} icon={Icon.CHEVRON_DOWN} />
      </div>
    );
  }
}

export default Picker;
