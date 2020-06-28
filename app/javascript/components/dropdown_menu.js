import PropTypes from 'prop-types';
import React from 'react';
import { noop } from 'lodash';

const Component = ({
  label,
  children,
  visible,
  setVisible,
  containerProps,
  ...props
}) => {
  return (
    <Wrapper onClick={setVisible} {...containerProps}>
      {label}
      <DropDownMenu visible={visible} {...props}>
        {children}
      </DropDownMenu>
    </Wrapper>
  );
};

Component.propTypes = {
  label: PropTypes.oneOfType([PropTypes.string, PropTypes.node]).isRequired,
  children: PropTypes.node.isRequired,
  containerProps: PropTypes.object,
  visible: PropTypes.bool,
  setVisible: PropTypes.func,
};

Component.defaultProps = {
  containerProps: {},
  visible: false,
  setVisible: noop,
};

export default Component;

const Wrapper = (props) => (
  <div
    css={{
      position: 'relative',
    }}
    {...props}
  />
);

const DropDownMenu = ({ visible, ...props }) => (
  <div
    css={{
      background: '#fff',
      border: '1px solid #dcdcdc',
      borderRadius: 5,
      boxShadow: '0 0 20px rgba(0,0,0,.1)',
      display: visible ? 'inline-block' : 'none',
      minWidth: '300px',
      overflow: 'hidden',
      padding: 15,
      position: 'absolute',
      right: -20,
      textDecoration: 'none',
      textOverflow: 'ellipsis',
      top: '150%',
      zIndex: 999,
    }}
    {...props}
  />
);
