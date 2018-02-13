import { result, contains, isFunction, each, without, extend } from 'underscore';
import $ from 'jquery';
import { Events } from 'backbone';
import Keycodes from 'util/keycodes';

export const KEYDOWN = 'keydown';
export const PUSH = 'focus_stack:push';
export const POP = 'focus_stack:pop';
export const REMOVE = 'focus_stack:remove';
export const REGISTER = 'focus_stack:register';
export const UNREGISTER = 'focus_stack:unregister';
export const FOCUS = 'focus_stack:focus';
export const ROUTE_CHANGE = 'route:changed';

/**
 * FocusStack is responsible for determining what components should be focused
 * on and what components should be blurred.  When a modal is popped,
 * the modal component will be on top of the focus stack and in focus.  If a
 * picker is opened in a modal, the picker pop-up will be on the top of the
 * focus stack and in focus. When a user clicks anywhere outside of the
 * component, that component will lose focus be popped off the focus stack.
 *
 * FocusStack expects the components pushed onto the stack to have a particular
 * interface as described below:
 *
 *   focusable.$el
 *     A jquery instance pointing to the top-level of the focusable object.
 *     This is initialized in componentDidMount with:
 *     `this.$el = $(this.getDOMNode());`
 *
 *   focusable.close
 *     A function called whenever the component loses focus.
 *
 * Optional interface:
 *
 *   focusable.willClose
 *     A function that is called before the component loses focus. If you
 *     return false from willClose, then the focusable will not lose focus.
 *
 *   focusable.focusChanged
 *     a function that notifies the object that the focus has changed to
 *     something else. This is only sent to objects currently in the focus
 *     stack.  It receives one argument, a boolean, indicating if the
 *     component is on the top of the stack.
 *
 *   focusable.focusPriority
 *     Defaults to 0. If a focusable gets pushed onto the stack, it will not
 *     close other focusables of a higher priority.
 **/
export default class FocusStack {
  constructor () {
    extend(this, Events);
    this._focusStack = [];
    this._focusRegister = {};

    if (typeof window !== 'undefined') {
      this._registerEventListeners();
    }
  }

  registerFocusable (id, focusable) {
    this._focusRegister[id] = focusable;
  }

  unregisterFocusable (id) {
    delete this._focusRegister[id];
  }

  focusOn (id) {
    const focusable = this._focusRegister[id];

    if (focusable) {
      this.pushFocusStack(focusable);
    }
  }

  _registerEventListeners () {
    const self = this;
    const $window = $(window);

    if (window.addEventListener) {
      window.addEventListener('click', e => this._handleClick(e), true);
      window.addEventListener('dragstart', e => this._handleClick(e), true);
    }

    // register focus stack event listeners
    $window.on(PUSH, (event, focusable, clickEvent) => {
      if (clickEvent && clickEvent.target) {
        const $anchor = $(clickEvent.target).closest('.focus--anchor');

        if ($anchor.length) {
          focusable._focusAnchor = $anchor;
        }
      }

      this.pushFocusStack(focusable);
    });

    $window.on(KEYDOWN, e => this._handleKeyDown(e));
    $window.on(POP, () => this._closeTopOfStack());
    $window.on(REMOVE, (event, focusable) => this.removeFromStack(focusable));
    $window.on(REGISTER, (event, id, focusable) => this.registerFocusable(id, focusable));
    $window.on(UNREGISTER, (event, id) => this.unregisterFocusable(id));
    $window.on(FOCUS, (event, id) => this.focusOn(id));
    $window.on(ROUTE_CHANGE, () => this._routeChanged());
  }

  _routeChanged () {
    this._closeAllFocusStack();
  }

  _handleClick (event) {
    this._closeTopOfStack($.event.fix(event));
  }

  _handleKeyDown ({ keyCode }) {
    switch (keyCode) {
      case Keycodes.ESC:
        this._closeTopOfStack();
        break;
    }
  }

  _closeTopOfStack (event) {
    let focusable, close,
        $target = event && $(event.target);

    if (this._focusStack.length > 0) {
      do {
        focusable = this._focusStack.pop();

        // if the click target is in the focusable parent, then stop
        // otherwise we close it...
        if (event && $target.closest(focusable.$el).length > 0) {
          this._pushOntoStack(focusable);
          break;
        } else {
          // let's see if the focusable will let us continue
          close = true;
          if (isFunction(focusable.willClose)) {
            close = focusable.willClose(event);
          }

          if (close) {
            focusable.close();
            this._focusStackChanged();
          }

          // if they're clicking on the same thing that opened up the focusable, let's just let it close
          if (event && focusable._focusAnchor && $target.closest(focusable._focusAnchor).length > 0) {
            event.stopPropagation();
          }

          break;
        }
      } while (this._focusStack.length > 0);
    }
  }

  _closeAllFocusStack () {
    let focusable;

    while ((focusable = this._focusStack.pop())) {
      focusable.close();
    }
  }

  pushFocusStack (focusable) {
    if (!contains(this._focusStack, focusable)) {
      this._willFocus(focusable);
      this._pushOntoStack(focusable);
    }
  }

  _pushOntoStack (focusable) {
    this._focusStack.push(focusable);
    this._focusStackChanged();
  }

  _willFocus (focusable) {
    const focusPriority = result(focusable, 'focusPriority') || 0;

    each(this._focusStack, function (otherFocusable) {
      let otherPriority = result(otherFocusable, 'focusPriority') || 0,
          close = true;

      if (focusPriority < otherPriority) {
        return;
      }

      if (isFunction(otherFocusable.shouldCloseFor)) {
        close = otherFocusable.shouldCloseFor(focusable);
      } else {
        /**
         * #closest traverses upwards through ancestors to determine if it is
         * nested within otherFocusable
         **/
        const $el = focusable && focusable.$el;
        const $otherEl = otherFocusable && otherFocusable.$el;
        const length = $el && $otherEl && $el.closest($otherEl).length;

        if (length) {
          close = false;
        }
      }

      if (close) {
        otherFocusable.close();
      }
    });
  }

  _focusStackChanged () {
    let focusable,
        i = this._focusStack.length,
        topOfStack = true;

    while (--i >= 0) {
      focusable = this._focusStack[i];

      if (isFunction(focusable.focusChanged)) {
        focusable.focusChanged(topOfStack);
      }

      topOfStack = false;
    }
  }

  removeFromStack (focusable) {
    this._focusStack = without(this._focusStack, focusable);
    this._focusStackChanged();
  }
}
