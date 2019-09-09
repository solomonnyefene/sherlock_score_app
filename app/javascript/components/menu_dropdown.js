import React from 'react';
import classnames from 'classnames';

import styles from './menu_dropdown.module.scss';

export default class MenuDropdown extends React.Component {
  state = {
    expanded: false
  };

  static defaultProps = {
    openLeft: false,
    leftOffset: null,
    buttonComponent: <i className="fa fa-ellipsis-h" />,
  };

  componentWillMount () {
    document.addEventListener('mousedown', this.handleClick, false);
  }

  componentWillUnmount () {
    document.removeEventListener('mousedown', this.handleClick, false);
  }

  handleClick = event => {
    if (!this.ref || this.ref.contains(event.target)) {
      return;
    }

    this.setState({ expanded: false });
  };

  renderOption = option => {
    if (option.href) {
      return (
        <a
          target="_blank"
          key={option.key}
          href={option.href}
          className={styles.option}
          {...option}
        >
          {option.label}
        </a>
      );
    }

    return (
      <li
        key={option.key}
        className={styles.option}
        onClick={() => option.onPress()}
        {...option}
      >
        {option.label}
      </li>
    );
  }

  render() {
    const { expanded } = this.state;
    const { openLeft, leftOffset, buttonComponent } = this.props;

    const containerClasses = classnames(
      styles.container,
      {
        [styles.openleft]: openLeft,
      }
    );

    const dropdownClasses = classnames(
      styles.dropdown,
      {
        [styles.active]: expanded,
        [styles.openleft]: openLeft,
      }
    );

    const valueClasses = classnames(
      styles.value,
      {
        [styles.active]: expanded,
      }
    );

    const dropdownStyle = openLeft && leftOffset
      ? { left: leftOffset }
      : {};

    return (
      <div
        className={containerClasses}
        ref={ref => { this.ref = ref; }}
        onClick={() => this.setState({ expanded: !expanded })}
      >
        <div className={valueClasses}>
          { buttonComponent }
        </div>
        <div
          style={dropdownStyle}
          className={dropdownClasses}
        >
          <ul>
          {this.props.options.map(this.renderOption)}
          </ul>
        </div>
      </div>
    );
  }
}
