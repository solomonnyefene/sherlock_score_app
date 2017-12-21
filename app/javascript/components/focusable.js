import React, { Component } from 'react';
import ReactDOM from 'react-dom';
import $ from 'jquery';
import { isFunction } from 'underscore';

const $window = $(window);

/**
 * The Focusable component simplifies interactions with the focus stack when
 * a component:
 *   - gains focus when the user clicks on the component
 *   - loses focus when the user clicks outside of the component
 *   - loses focus when the user hits the `ESC` key
 *
 * Usage:
 *   <Focusable onFocus={function () { ... }}
 *              onBlur={function () { ... }}
 *              beforeBlur={function () { ...; return true/false; }}>
 *     <ComponentToBeFocusable />
 *   </Focusable>
 *
 * Note:
 *   The beforeBlur callback must return `true` if the component will close or
 *   `false` if the component will remain in focus.
 **/
class Focusable extends Component {
  state = {
    focused: false
  };

  componentDidMount () {
    const { focusOnMount, focusId } = this.props;

    this.$el = $(ReactDOM.findDOMNode(this));

    if (focusOnMount) {
      this._focus();
    }

    if (focusId) {
      $window.trigger('focus_stack:register', [focusId, this]);
    }
  }

  componentWillUnmount () {
    const { focusId } = this.props;

    this.$el = undefined;

    $window.trigger('focus_stack:remove', this);

    if (focusId) {
      $window.trigger('focus_stack:unregister', focusId);
    }
  }

  _focus () {
    $window.trigger('focus_stack:push', this);
  }

  // focusChanged called by the focus stack, only for items in the focus stack
  focusChanged (isInFocus) {
    const { onFocus } = this.props;

    if (isInFocus && isFunction(onFocus)) {
      onFocus();
    }

    this.setState({ focused: true });
  }

  willClose () {
    const { beforeBlur } = this.props;

    if (isFunction(beforeBlur)) {
      return beforeBlur();
    } else {
      // ensure component will still close if no beforeBlur is provided
      return true;
    }
  }

  close () {
    const { onBlur } = this.props;

    if (isFunction(onBlur)) {
      onBlur();
    }

    this.setState({ focused: false });
  }

  render () {
    const { focused } = this.state;
    const { children } = this.props;
    const styles = {};

    if (!focused) {
      styles.cursor = 'pointer';
    }

    return (
      <div className="focusable" onClick={this._focus} style={styles}>
        {children}
      </div>
    );
  }
};

export default Focusable;
