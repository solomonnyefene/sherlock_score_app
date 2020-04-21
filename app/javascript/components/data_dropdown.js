import React, { useState } from 'react';
import MaterialIcon from 'material-icons-react';
import PropTypes from 'prop-types';

import { _css, css, cx } from 'components/styling';

const Button = ({ label, options, onClick }) => {
  const [expanded, setExpanded] = useState(false);

  const renderOption = (option, key) => {
    return (
      <DropdownOptions
        key={key}
        onClick={() => onClick(option.label)}
        {...option}
      >
        {option.name || option.label}
      </DropdownOptions>
    );
  };

  const renderCategory = (options) => {
    return Object.keys(options).map((category) => (
      <>
        <h1 className="text-sm my-2 uppercase text-gray-500 font-bold cursor-default">
          {category}
        </h1>
        <ul className="mb-4">{options[category].map(renderOption)}</ul>
      </>
    ));
  };

  return (
    <div
      className={cx(button, { [button_active]: expanded })}
      onClick={() => setExpanded(!expanded)}
    >
      <span className="truncate">{label}</span>
      <MaterialIcon icon="arrow_drop_down" size={22} />
      {options && (
        <div
          className={cx(dropdown, {
            [dropdown_active]: expanded,
          })}
        >
          {renderCategory(options)}
        </div>
      )}
    </div>
  );
};

Button.propTypes = {
  label: PropTypes.string,
  options: PropTypes.objectOf(
    PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string.isRequired,
        name: PropTypes.string,
      })
    )
  ).isRequired,
  onClick: PropTypes.func.isRequired,
};

Button.defaultProps = {
  label: '',
};

const button = _css`
  align-items: center;
  background-color: #f4f4f4;
  border-radius: 5%;
  border: 1px solid #dddddd;
  cursor: pointer;
  display: flex;
  font-size: 14px;
  height: fit-content;
  padding: 2.5px 2.5px 2.5px 7.5px;
  position: relative;

  i {
    position: relative;
    transition: all 200ms ease-in-out;
    vertical-align: middle;
  }
`;

const button_active = _css`
  i {
    transform: rotate(180deg);
  }
`;

const dropdown = _css`
  background-color: #f4f4f4;
  border: 1px solid #dddddd;
  bottom: -5px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  display: none;
  min-width: 100px;
  opacity: 0;
  overflow: scroll;
  padding: 10px 20px;
  position: absolute;
  text-decoration: none;
  text-overflow: ellipsis;
  transform: translate(0, 100%);
  transform: translate(0, calc(100% + 20px)) scale(0.9);
  transition-property: opacity, transform;
  transition: opacity 200ms ease-in-out;
  z-index: -1;
`;

const dropdown_active = _css`
  display: inline-block;
  max-height: 300px;
  opacity: 1;
  transform: translate(0, 100%) scale(1);
  z-index: 999;
`;

const DropdownOptions = (props) => (
  <li
    css={css`
      align-items: center;
      color: #767c8c;
      cursor: pointer;
      display: flex;
      font-size: 16px;
      line-height: 14px;
      margin-bottom: 10px;
      overflow: hidden;
      padding: 0 10px;
      padding: 4px 0;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
    `}
    {...props}
  />
);

export default Button;
