import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';

import MaterialIcon from 'material-icons-react';
import styles from './select.scss';


export default class Select extends Component {
  static propTypes = {
    value: PropTypes.string,
    options: PropTypes.array,
    onChange: PropTypes.func,
    valueClass: PropTypes.string,
  };

  static defaultProps = {
    value: '',
    options: [],
    onChange: noop,
    valueClass: ''
  };

  constructor (props) {
    super(props);

    this.state = {
      currentValue: props.value,
      expanded: false
    }
  };

  valueChanged (value) {
    const { onChange } = this.props;

    this.setState({
      currentValue: value,
      expanded: false
    });
    onChange(value);
  }

  render() {
    const { options, valueClass } = this.props;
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
          <span>{ currentValue }</span>
          <MaterialIcon icon="arrow_drop_down" size={22} />
        </div>
        <div className={dropdownClasses}>
          {options.map((option, index) => (
            <div
              className={styles.option}
              key={index}
              onClick={() => this.valueChanged(option)}
            >
              {option}
            </div>
          ))}
        </div>
      </div>
    );
  }
};
