import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';

import MaterialIcon from 'material-icons-react';
import styles from './select.scss';

export default class Select extends Component {
  static propTypes = {
    options: PropTypes.array,
    action: PropTypes.string,
    onChange: PropTypes.func,
    onAction: PropTypes.func,
    valueClass: PropTypes.string,
    containerClass: PropTypes.string,
    showDropdownArrow: PropTypes.bool,
  };

  static defaultProps = {
    value: '',
    options: [],
    action: null,
    onChange: noop,
    valueClass: '',
    containerClass: '',
    showDropdownArrow: true,
  };

  constructor (props) {
    super(props);

    this.state = {
      currentValue: props.options.find(o => o.key === props.value),
      expanded: false,
    };
  }

  componentWillMount () {
    document.addEventListener('mousedown', this.handleClick, false);
  }

  componentWillUnmount () {
    document.removeEventListener('mousedown', this.handleClick, false);
  }

  handleClick = event => {
    if (!this.ref) {
      return;
    }

    if (this.ref.contains(event.target)) {
      return;
    }

    this.setState({ expanded: false });
  };

  valueChanged (value) {
    const {
      onChange,
    } = this.props;

    this.setState({
      expanded: false,
      currentValue: value,
    });

    onChange(value.key || value);
  }

  onAction = () => {
    this.props.onAction();
    this.setState({ expanded: false });
  }

  render() {
    const {
      action,
      options,
      checkable,
      valueClass,
      containerClass,
      dropdownLabel,
      dropdownHeader,
      showDropdownArrow,
    } = this.props;

    const { currentValue, expanded } = this.state;

    const dropdownClasses = classNames(styles.dropdown, {
      [styles.active]: expanded
    });

    const valueClasses = classNames(styles.value, valueClass, {
      [styles.active]: expanded
    });

    const containerClasses = classNames(styles.container, containerClass);

    return (
      <div className={containerClasses} ref={ref => { this.ref = ref; }}>
        <div
          className={valueClasses}
          onClick={() => this.setState({ expanded: !expanded })}
        >
          <span>{ dropdownLabel || currentValue && currentValue.name }</span>
          { showDropdownArrow && <MaterialIcon icon="arrow_drop_down" size={22} /> }
        </div>
        <div className={dropdownClasses}>
        {dropdownHeader && <div className={styles.dropdownHeader}>{dropdownHeader}</div>}
          <ul>
          {options.map((option, index) => (
            <li
              className={styles.option}
              key={index}
              onClick={() => this.valueChanged(option)}
            >
              {checkable && <input type='checkbox' checked={option.show} readOnly/>}
              {option.name}
            </li>
          ))}
          </ul>
          { action &&
            <div className={ styles.actions }>
              <a onClick={this.onAction}>{ action }</a>
            </div> }
        </div>
      </div>
    );
  }
}
