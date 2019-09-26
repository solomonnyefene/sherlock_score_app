import React from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';
import Radio from 'components/core/radio';

const RadioList = ({ options, onChange, value }) => {
  return (
    <ul>
      {options.map(({ key, label }) => (
        <li key={key}>
          <Radio
            name={name}
            value={key}
            currentValue={value}
            onChange={onChange}
          >
            {label}
          </Radio>
        </li>
      ))}
    </ul>
  );
};

RadioList.propTypes = {
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  )
};

RadioList.defaultProps = {
  onChange: noop
};

export default RadioList;
