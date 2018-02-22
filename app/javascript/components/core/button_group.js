import React, { Component } from 'react';
import { each, contains, isArray, toArray, isUndefined, isFunction, rest } from 'underscore';
import Tooltip from 'shell/tooltip';
import classNames from 'classnames';

const DEFAULT_PROMISE_STATE_NAME = {
  loading: false
};

class ButtonGroup extends Component {
  state = DEFAULT_PROMISE_STATE_NAME;

  static defaultProps = {
    buttonSize: 'small',
    inline: false
  };

  componentDidMount () {
    const { options } = this.props;

    each(options, ({ key, tooltip }) => {
      if (tooltip) {
        const ref = new Tooltip('top', {
          target: this.refs[key],
          body: tooltip
        });

        ref.getContainer().css({ width: '20em' });
      }
    });
  }

  _isSelected (key) {
    const { selected } = this.props;

    if (isArray(selected)) {
      return contains(selected, key);
    }

    if (!isUndefined(selected)) {
      return selected === key
    }

    return false
  }

  _promisedHandler () {
    const args = [].slice.call(arguments);

    return () => {
      this._promisedCallback.apply(this, args.concat([].slice.call(arguments)))
    };
  }

  _promisedCallback () {
    const args = toArray(arguments);
    args.splice(1, 0, DEFAULT_PROMISE_STATE_NAME);

    this._namedPromiseCallback.apply(this, args);
  }

  _namedPromiseCallback (callbackName, stateName) {
    const cb = this.props[callbackName];

    if (isFunction(cb)) {
      const promise = cb.apply(this.props, rest(arguments, 2))

      this._promisedState(promise, stateName);
      return promise;
    }
  }

  _promisedState (promise, stateName = DEFAULT_PROMISE_STATE_NAME) {
    if (promise && promise.done) {
      this.setState({ [stateName]: true });

      promise.always(() => {
        if (this.isMounted()) {
          this.setState({ [stateName]: false });
        }
      });
    }
  }

  _renderOption (option, index) {
    const { buttonSize, disabled } = this.props;
    const { loading } = this.state;
    const selected = this._isSelected(option.key);
    const classes = {
      'button': true,
      'buttongroup--button': true,
      'buttongroup--button-selected': selected,
      [buttonSize]: true
    };

    return (
      <button
        ref={option.key}
        key={index}
        disabled={disabled || loading}
        className={classNames(classes)}
        onClick={this._promisedHandler('onClick', option)}
      >
        {option.name}
      </button>
    );
  }

  render () {
    const { inline, type, options } = this.props;
    const parentClasses = {
      'buttongroup': true,
      'buttongroup-inline': inline,
      [`buttongroup-${type}`]: true
    };

    return (
      <div className={classNames(parentClasses)}>
        {options.map((option, index) => this._renderOption(option, index))}
      </div>
    );
  }
}

export default ButtonGroup;
