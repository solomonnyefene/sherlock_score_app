import React, { useState } from 'react';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';

import { _css, css, cx } from 'components/styling';

const Button = ({ label, options, onClick }) => {
  const [expanded, setExpanded] = useState(false);

  const renderOption = option => {
    return (
      <DropdownOptions
        key={option.key}
        onClick={() => onClick(option.label)}
        {...option}
      >
        {option.label}
      </DropdownOptions>
    );
  };

  return (
    <div
      className={cx(button, { [button_active]: expanded })}
      onClick={() => setExpanded(!expanded)}
    >
      <span>{label}</span>
      <MaterialIcon icon="arrow_drop_down" size={22} />
      {options && (
        <div
          className={cx(dropdown, {
            [dropdown_active]: expanded
          })}
        >
          <ul>{options.map(renderOption)}</ul>
        </div>
      )}
    </div>
  );
};

Button.propTypes = {
  label: PropTypes.string,
  options: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.number,
      label: PropTypes.string
    })
  ).isRequired,
  onClick: PropTypes.func.isRequired
};

Button.defaultProps = {
  label: ''
};

const button = _css`
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #dddddd;
  border-radius: 5%;
  padding: 2.5px 2.5px 2.5px 7.5px;
  background-color: #f4f4f4;
  font-size: 14px;
  height: fit-content;
  cursor: pointer;


  span {
    vertical-align: middle;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }

  i {
    position: relative;
    vertical-align: middle;
    transition: all 200ms ease-in-out;
  }
`;

const button_active = _css`
  i {
    transform: rotate(180deg);
  }
`;

const dropdown = _css`
  position: absolute;
  bottom: -5px;
  background-color: #f4f4f4;
  min-width: 100px;
  padding: 0 20px;
  border: 1px solid #dddddd;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  transition: opacity 200ms ease-in-out;
  transition-property: opacity, transform;
  opacity: 0;
  transform: translate(0, 100%);
  transform: translate(0, calc(100% + 20px)) scale(0.9);
  z-index: -1;
  text-overflow: ellipsis;
  text-decoration: none;
  overflow: hidden;
  display: none; 
`;

const dropdown_active = _css`
  display: inline-block;
  opacity: 1;
  transform: translate(0, 100%) scale(1);
  z-index: 999;
  max-height: 300px;
`;

const DropdownOptions = props => (
  <li
    css={css`
      color: #767c8c;
      font-size: 16px;
      line-height: 14px;
      padding: 0 10px;
      white-space: nowrap;
      text-overflow: ellipsis;
      text-decoration: none;
      overflow: hidden;
      margin: 12px 0;
      padding: 4px 0;
      display: flex;
      align-items: center;
      cursor: pointer;
    `}
    {...props}
  />
);

export default Button;
