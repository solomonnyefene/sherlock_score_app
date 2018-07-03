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
  };

  static defaultProps = {
    value: '',
    options: [],
    action: null,
    onChange: noop,
    valueClass: ''
  };

  constructor (props) {
    super(props);

    this.state = {
      currentValue: props.options.find(o => o.key === props.value),
      expanded: false
    }
  };

  valueChanged (value) {
    const { onChange } = this.props;

    this.setState({
      currentValue: value,
      expanded: false
    });
    onChange(value.key);
  }

  onAction = () => {
    this.props.onAction()
    this.setState({ expanded: false })
  }

  render() {
    const { options, valueClass, action, onAction } = this.props;
    const { currentValue, expanded } = this.state;

    const dropdownClasses = classNames(styles.dropdown, {
      [styles.active]: expanded
    });

    const valueClasses = classNames(styles.value, valueClass, {
      [styles.active]: expanded
    });

    return (
      <div className={ styles.container }>
        <div
          className={valueClasses}
          onClick={() => this.setState({ expanded: !expanded })}
        >
          <span>{ currentValue.name }</span>
          <MaterialIcon icon="arrow_drop_down" size={22} />
        </div>
        <div className={dropdownClasses}>
          <ul>
          {options.map((option, index) => (
            <li
              className={styles.option}
              key={index}
              onClick={() => this.valueChanged(option)}
            >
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
};
