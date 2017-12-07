import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import { isEqual, omit, pick } from 'underscore';
import Icon from './icon';

class Notice extends Component {
  static propTypes = {
    type: PropTypes.string,
    message: PropTypes.any,
    containerClass: PropTypes.string,
    onClose: PropTypes.func
  };

  constructor (props) {
    super(props);

    this.state = {
      visible: !!(props.children || props.message),
      type: props.type || Icon.INFO,
      message: props.message
    };
  }

  componentWillReceiveProps (nextProps) {
    const prevProps = pick(this.props, 'children', 'message', 'type');
    let newProps = pick(nextProps, 'children', 'message', 'type');

    if (!isEqual(prevProps, newProps)) {
      newProps = omit(nextProps, 'children');
      newProps.visible = true;
      this.setState(newProps);
    }
  }

  _getIcon () {
    const { type } = this.state;

    switch (type) {
      case 'alert':
        return Icon.WARNING;
      case 'danger':
      case 'error':
        return Icon.ERROR;
      case 'save':
      case 'success':
        return Icon.CHECK;
      case 'wait':
        return Icon.CLOCK;
      default:
        return Icon.INFO;
    }
  }

  close () {
    const { onClose } = this.props;

    this.setState({
      visible: false,
      message: null,
      type: null
    });

    onClose && onClose();
  }

  show (message, type) {
    this.setState({
      message: message,
      type: type,
      visible: true
    });
  }

  render () {
    const { containerClass, children } = this.props;
    const { type, visible, message } = this.state;

    const className = classNames('notice', {
      [`notice-${type}`]: type
    });

    if (!visible) {
      return <div className={className} style={{ display: 'none' }} />;
    }

    return (
      <div className={containerClass || 'content-row'}>
        <div className={className}>
          <Icon icon={this._getIcon()} marginRight />
          <span className="notice-text">
            {children || message}
          </span>
          <span onClick={() => this.close()} className="notice-close">
            <Icon icon={Icon.CLOSE} />
          </span>
        </div>
      </div>
    );
  }
}

export default Notice;
