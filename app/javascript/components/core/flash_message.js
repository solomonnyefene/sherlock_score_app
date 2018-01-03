import PropTypes from 'prop-types';
import React from 'react';
import classNames from 'classnames';

/**
 * FlashMessage Component
 *
 * @example:
 *   <FlashMessage ref="flashMessage">
 *     Message
 *   </FlashMessage>
 *
 * @property {number} [duration] - how long to show, before hide animation
 */
class FlashMessage extends React.Component {
  static displayName = 'FlashMessage';

  static defaultProps = {
    duration: 1500
  };

  static propTypes = {
    duration: PropTypes.number
  };

  state = {
    active: false
  };

  componentWillUnmount () {
    window.clearTimeout(this._timeout);
  }

  flash () {
    window.clearTimeout(this._timeout);

    this.setState({
      active: true
    });

    this._timeout = window.setTimeout(this.hide, this.props.duration);
  }

  hide = () => {
    window.clearTimeout(this._timeout);

    this.setState({
      active: false
    });
  }

  render () {
    const className = classNames('flash-message', {
      'flash-message__active': this.state.active
    });

    return (
      <span className={className}>
        {this.props.children}
      </span>
    );
  }
}

export default FlashMessage;
