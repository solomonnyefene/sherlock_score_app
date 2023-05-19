import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { noop } from 'underscore';
import classNames from 'classnames';
import { Link } from 'react-router-dom';

import MaterialIcon from 'material-icons-react';
import styles from './select.module.scss';
import SearchField from './search-field';

export default class Select extends Component {
  static propTypes = {
    options: PropTypes.array,
    action: PropTypes.string,
    actions: PropTypes.array,
    onChange: PropTypes.func,
    onAction: PropTypes.func,
    valueClass: PropTypes.string,
    containerClass: PropTypes.string,
    showDropdownArrow: PropTypes.bool,
    openLeft: PropTypes.bool,
    dropdownArrowColor: PropTypes.string,
    searchable: PropTypes.bool,
    labelClickHandler: PropTypes.func
  };

  static defaultProps = {
    value: '',
    options: [],
    action: null,
    actions: null,
    onChange: noop,
    valueClass: '',
    containerClass: '',
    showDropdownArrow: true,
    openLeft: false,
    dropdownArrowColor: '#000',
    searchable: false,
    labelClickHandler: null
  };

  constructor(props) {
    super(props);

    this.state = {
      currentValue: props.options.find(o => o.key === props.value),
      expanded: false,
      _options: []
    };
  }

  componentWillMount() {
    document.addEventListener('mousedown', this.handleClick, false);
  }

  componentDidMount() {
    const { options } = this.props;
    this.setState({
      _options: options
    });
  }

  componentWillUnmount() {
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

  handleLabelClick = () => {
    const { labelClickHandler } = this.props;

    this.setState(({ expanded }) => ({ expanded: !expanded }));

    return labelClickHandler && labelClickHandler();
  };

  handleLabelHover = () => {
    const { labelClickHandler } = this.props;

    return labelClickHandler && this.setState({ expanded: true });
  };

  valueChanged(value) {
    const { onChange } = this.props;

    this.setState({
      expanded: false,
      currentValue: value
    });

    onChange(value.key || value);
  }

  onAction = () => {
    this.props.onAction();
    this.setState({ expanded: false });
  };

  render() {
    const {
      action,
      actions,
      checkable,
      valueClass,
      containerClass,
      dropdownLabel,
      dropdownHeader,
      showDropdownArrow,
      dropdownArrowColor,
      openLeft,
      options,
      searchable,
      dropDownContainerClass
    } = this.props;

    const { currentValue, expanded, _options } = this.state;

    const dropdownClasses = classNames(styles.dropdown, {
      [styles.active]: expanded,
      [styles.left]: openLeft,
      [styles.right]: !openLeft
    });

    const valueClasses = classNames(styles.value, valueClass, {
      [styles.active]: expanded
    });

    const containerClasses = classNames(styles.container, containerClass);

    return (
      <div
        className={containerClasses}
        ref={ref => {
          this.ref = ref;
        }}
      >
        <div
          data-testid="label"
          className={valueClasses}
          onClick={this.handleLabelClick}
          onMouseOver={this.handleLabelHover}
        >
          <span>{dropdownLabel || (currentValue && currentValue.name)}</span>
          {showDropdownArrow && (
            <MaterialIcon
              color={dropdownArrowColor}
              icon="arrow_drop_down"
              size={22}
            />
          )}
        </div>
        <div className={dropdownClasses}>
          {(dropdownHeader || searchable) && (
            <div className={styles.dropdownHeader}>{dropdownHeader}</div>
          )}
          {searchable && (
            <div className={styles.searchBox}>
              <SearchField
                placeholder="search events"
                keys={['name']}
                list={options}
                onSearch={newOptions => {
                  this.setState(prev => ({
                    ...prev,
                    _options: newOptions
                  }));
                }}
              />
            </div>
          )}
          <ul className={dropDownContainerClass}>
            {_options.map((option, index) => (
              <li
                className={styles.option}
                key={index}
                onClick={() => this.valueChanged(option)}
              >
                {checkable && (
                  <input type="checkbox" checked={option.show} readOnly />
                )}
                {option.name}
              </li>
            ))}
          </ul>
          {action && (
            <div data-testid="anchor" className={styles.action}>
              <a onClick={this.onAction}>{action}</a>
            </div>
          )}
          {actions &&
            actions.map((_action, index) => (
              <div  data-testid="link" key={index} className={styles.actions}>
                {_action.href ? (
                  <a  {..._action} />
                ) : (
                  <Link
                    onClick={_ => this.setState({ expanded: false })}
                    {..._action}
                  />
                )}
              </div>
            ))}
        </div>
      </div>
    );
  }
}
