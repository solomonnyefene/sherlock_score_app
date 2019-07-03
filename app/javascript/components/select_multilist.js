import PropTypes from 'prop-types';
import React, { Component, Fragment } from 'react';
import classNames from 'classnames';
import map from 'lodash/map';
import each from 'lodash/each';
import find from 'lodash/find';
import noop from 'lodash/noop';

import MaterialIcon from 'material-icons-react';
import styles from './select_multilist.module.scss';

export default class SelectMultilist extends Component {
  static propTypes = {
    action: PropTypes.string,
    onChange: PropTypes.func,
    onAction: PropTypes.func,
    valueClass: PropTypes.string,
    containerClass: PropTypes.string,
    lists: PropTypes.arrayOf(PropTypes.shape({
      header: PropTypes.string,
      options: PropTypes.array,
    })),
  };

  static defaultProps = {
    value: '',
    lists: [],
    action: null,
    onChange: noop,
    valueClass: '',
    containerClass: ''
  };

  constructor (props) {
    super(props);

    const {
      value,
      lists,
    } = props;

    let currentValue = null;

    each(lists, list => {
      currentValue = find(list.options, option => option.key === value);
    });

    this.state = {
      currentValue,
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
    const { onChange } = this.props;

    this.setState({
      currentValue: value,
    });

    onChange(value.key || value);
  }

  onAction = () => {
    this.props.onAction();
    this.setState({ expanded: false });
  }

  renderLabel = () => {
    const {
      expanded,
      currentValue,
    } = this.state;

    const {
      valueClass,
      dropdownLabel,
    } = this.props;

    const valueClasses = classNames(styles.value, valueClass, {
      [styles.active]: expanded
    });

    return (
      <div
        className={valueClasses}
        onClick={() => this.setState({ expanded: !expanded })}
      >
        <span>{ dropdownLabel || currentValue && currentValue.name }</span>
        <MaterialIcon icon="arrow_drop_down" size={22} />
      </div>
    );
  };

  renderLists = () => {
    const {
      lists,
      checkable,
    } = this.props;

    return map(lists, (list, index) => {
      const {
        header,
        options,
      } = list;

      if (!list.options || !list.options.length) {
        return null;
      }

      return (
        <Fragment key={index}>
          <div className={styles.dropdownHeader}>
              {header}
          </div>
          <ul>
            {map(options, (option, index) => (
              <li
                key={index}
                className={styles.option}
                onClick={() => this.valueChanged(option)}
              >
                {checkable && (
                  <input type='checkbox' checked={option.show} readOnly/>
                )}
                { option.name }
              </li>
            ))}
          </ul>
        </Fragment>
      );
    });
  };

  renderAction = () => {
    const {
      action,
    } = this.props;

    return action
      ? (
        <div className={ styles.actions }>
          <a onClick={this.onAction}>{ action }</a>
        </div>
      ) : null;
  };

  render() {
    const {
      expanded,
    } = this.state;

    const {
      containerClass,
    } = this.props;

    const dropdownClasses = classNames(styles.dropdown, {
      [styles.active]: expanded
    });

    const containerClasses = classNames(styles.container, containerClass);

    return (
      <div className={containerClasses} ref={ref => { this.ref = ref; }}>
        { this.renderLabel() }
        <div className={dropdownClasses}>
          { this.renderLists() }
          { this.renderAction() }
        </div>
      </div>
    );
  }
}
