import React, { useState } from 'react';
import MaterialIcon from 'material-icons-react';

import { _css, css, cx } from 'components/styling';

const Button = ({ label, options }) => {
  const [expanded, setExpanded] = useState(false);

  const renderOption = ({ onPress, ...option }) => {
    return (
      <DropdownOptions key={option.key} onClick={() => onPress()} {...option}>
        {option.label}
      </DropdownOptions>
    );
  };

  const renderLists = () => {
    return <ul>{options.map(renderOption)}</ul>;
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
          {renderLists()}
        </div>
      )}
    </div>
  );
};

const button = _css`
  align-items: center;
  border-radius: 1px;
  border: 1px solid #dddddd;
  cursor: pointer;
  display: flex;
  height: 40px;
  justify-content: center;
  position: relative;
  width: 100px;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    vertical-align: middle;
    white-space: nowrap;
  }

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
  background: #fff;
  border: 1px solid #dcdcdc;
  bottom: -5px;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  display: none;
  opacity: 0;
  overflow: hidden;
  padding: 0 20px;
  position: absolute;
  text-decoration: none;
  text-overflow: ellipsis;
  transform: translate(0, 100%);
  transform: translate(0, calc(100% + 20px)) scale(0.9);
  transition-property: opacity, transform;
  transition: opacity 200ms ease-in-out;
  width: 150px;
  z-index: -1;
`;

const dropdown_active = _css`
  display: inline-block;
  max-height: 300px;
  opacity: 1;
  transform: translate(0, 100%) scale(1);
  z-index: 999;
`;

const DropdownOptions = props => (
  <li
    css={css`
      align-items: center;
      color: #767c8c;
      display: flex;
      font-size: 16px;
      line-height: 14px;
      margin: 12px 0;
      overflow: hidden;
      padding: 4px 0;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
    `}
    {...props}
  />
);

export default Button;
