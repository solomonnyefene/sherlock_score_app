import React from 'react';
import PropTypes from 'prop-types';

const propTypes = {
  errors: PropTypes.arrayOf(PropTypes.string).isRequired,
};

const ErrorList = ({ errors, }) => (
  <ul>
    {errors.map(message => (
      <li key={message} color="error">
        {message}
      </li>
    ))}
  </ul>
);

ErrorList.propTypes = propTypes;

export default ErrorList;
