import React from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';

const AddCondition = ({ disabled, onClick }) => (
  <Link disabled={disabled} onClick={disabled ? noop : onClick}>
    + condition
  </Link>
);

const Link = ({ disabled, ...props }) => (
  <a
    css={{
      fontWeight: 'bold',
      color: '#4a90e1',
      textDecoration: 'none',
      fontFamily: '"Proxima Nova", "Lato", sans-serif',      
      cursor: disabled ? 'not-allowed' : 'pointer',
      display: 'block',
      marginTop: '20px',
      marginBottom: '20px'
    }}
    {...props}
  />
);

AddCondition.propTypes = {
  disabled: PropTypes.bool,
  editable: PropTypes.bool,
  isNested: PropTypes.bool,
  onClick: PropTypes.func
};

AddCondition.defaultProps = {
  disabled: false,
  editable: false,
  isNested: false,
  onClick: noop
};

export default AddCondition;
