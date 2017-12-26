import React from 'react';
import createReactClass from 'create-react-class'
import _ from 'underscore';
import classNames from 'classnames';
// import styles from './split_button.scss';

const SplitButton = createReactClass({
  getDefaultProps: function () {
    return {
      dropdown: false
    };
  },

  getInitialState: function () {
    return {
      open: false
    };
  },

  setOpenState: function (open) {
    this.setState({
      open: open
    });
  },

  render: function () {
    var buttonClasses = {},
        dropdown = this.props.dropdown,
        children = this.props.children,
        valueContent = this.props.valueContent,
        hideSplitValue = this.props.hideSplitValue,
        other = _.omit(this.props, 'buttonClasses', 'dropdown', 'children', 'valueContent', 'hideSplitValue'),
        labelClasses = {
          'split-button-label': true,
          'split-button-dropdown': !!dropdown
        };

    _.defaults(buttonClasses, {
      'button': true,
      'split-button': true,
      'opened': dropdown && this.state.open
    });

    if (this.props.className) {
      buttonClasses[this.props.className] = true;
    }

    return (
      <button {...other} className={classNames(buttonClasses)}>
        <span className={classNames(labelClasses)}>
          {children}
        </span>
        {hideSplitValue ? null : <span className="split-button-value">{valueContent}</span>}
      </button>
    );
  }
});

export default SplitButton;
