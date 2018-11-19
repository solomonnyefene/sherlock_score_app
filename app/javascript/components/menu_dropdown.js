import React from 'react';
import classnames from 'classnames';

import styles from './menu_dropdown.scss';

export default class MenuDropdown extends React.Component {
  state = {
    expanded: false
  };

  static defaultProps = {
    openLeft: false,
    buttonStyle: false,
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

  render() {
    const { expanded } = this.state;
    const { openLeft, buttonStyle, buttonComponent } = this.props

    const containerClasses = classnames(
      styles.container,
      {
        [styles.button]: buttonStyle,
      }
    )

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

    return (
      <div className={containerClasses} ref={ref => { this.ref = ref; }}>
        <div
          className={valueClasses}
          onClick={() => this.setState({ expanded: !expanded })}
        >
          { buttonComponent }
        </div>
        <div className={dropdownClasses}>
          <ul>
          {this.props.options.map((option, index) => (
            <li
              className={styles.option}
              key={option.key}
              onClick={() => option.onPress()}
            >
              {option.label}
            </li>
          ))}
          </ul>
        </div>
      </div>
    );
  }
}