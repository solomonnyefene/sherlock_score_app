import React from 'react';
import PropTypes from 'prop-types';
import { noop } from 'lodash';
import Radio from '../components/core/radio';

const RadioList = ({ options, onChange, value }) => {
  const style = { width: '134px' };
  return (
    <ul>
      {options.map(({ key, label }) => (
        <li key={key} style={style}>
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
      label: PropTypes.string.isRequired,
    })
  ),
};

RadioList.defaultProps = {
  onChange: noop,
};

export default RadioList;
