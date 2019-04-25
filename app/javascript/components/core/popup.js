import React, { Component } from 'react';
import $ from 'jquery';
import _ from 'underscore';
import FocusStack, { PUSH, REMOVE } from 'focus_stack/focus_stack';

const OFFSET = 40;

class Popup extends Component {
  static defaultProps = {
    focusPriority: 0,
    align: 'left',
    className: 'picker-popup',
    pushToStack: true,
    centerOnOpen: true
  };

  componentDidMount () {
    this.$el = $(this.refs.popup);
    this.$window = $(window);
  }

  componentWillUnmount () {
    this.$window.trigger(REMOVE, this);
  }

  // part of the FocusStack interface
  focusPriority () {
    return this.props.focusPriority;
  }

  toggle (event) {
    if (this.isVisible()) {
      this.close();
    } else {
      this.open(event);
    }

    if (event) {
      event.stopPropagation();
    }
  }

  isVisible () {
    return this.$el.is(':visible');
  }

  center () {
    var $window = $(window);
    var viewPortTop = $window.scrollTop();
    var viewPortBottom = $window.scrollTop() + $window.height();

    var top = this.$el.offset().top;
    var height = this.$el.height();
    var bottom = top + height;

    if (top < viewPortTop) {
      $('html, body').animate({
        scrollTop: top - OFFSET
      }, 500);
    } else if (bottom > viewPortBottom) {
      $('html, body').animate({
        scrollTop: viewPortTop + (bottom - viewPortBottom) + OFFSET
      }, 500);
    }
  }

  open (event) {
    this.$el.show();

    if (this.props.pushToStack) {
      this.$window.trigger(PUSH, [this, event]);
    }

    if (this.props.onOpen) {
      this.props.onOpen();
    }

    if (this.props.centerOnOpen) {
      this.center();
    }

    this._stateChanged(true);
  }

  close () {
    this.$el.hide();
    this.$window.trigger(REMOVE, this);

    if (this.props.onClose) {
      this.props.onClose();
    }

    this._stateChanged(false);
  }

  _stateChanged (open) {
    if (this.props.onStateChanged) {
      this.props.onStateChanged(open);
    }
  }

  render () {
    const { children, align, style = {} } = this.props;
    let { className } = this.props;

    if (align === 'right') {
      className += ' popup-right';
    }

    if (!children) {
      return (
        <div className={className} ref="popup" />
      );
    }

    return (
      <div
        ref="popup"
        style={style}
        className={className}
      >
        <div className="popup--children">
          {children}
        </div>
      </div>
    );
  }
}

export default Popup;
