import React from 'react';
import PropTypes from 'prop-types';
import OutsideClickHandler from 'react-outside-click-handler';

import BaseModal from './../modals/base_modal';

export default class Popup extends React.Component {
  static propTypes = {
    open: PropTypes.bool,
    children: PropTypes.node,
    onOutsideClick: PropTypes.func
  };

  static defaultProps = {
    open: false,
    children: null,
    onOutsideClick: () => {}
  };

  render() {
    const { open, children, onOutsideClick } = this.props;

    return (
      open &&
      children && (
        <BaseModal>
          <OutsideClickHandler onOutsideClick={onOutsideClick}>
            {children}
          </OutsideClickHandler>
        </BaseModal>
      )
    );
  }
}
