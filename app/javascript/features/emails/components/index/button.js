import React, { useState } from 'react';
import MaterialIcon from 'material-icons-react';

import { _css, cx } from 'components/styling';

const Button = ({ label }) => {
  const [expanded, setExpanded] = useState(false);

  // @TODO: Options
  const renderLists = () => {};

  return (
    <div
      className={cx(button, { [button_active]: expanded })}
      onClick={() => setExpanded(!expanded)}
    >
      <span>{label}</span>
      <MaterialIcon icon="arrow_drop_down" size={22} />
      <div
        className={cx(dropdown, {
          [dropdown_active]: expanded
        })}
      >
        {renderLists()}
      </div>
    </div>
  );
};

const button = _css`
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 1px solid #dddddd;
  border-radius: 1px;
  height: 40px;
  width: 100px;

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
  left: -9999px;
  background: #fff;
  padding: 0 20px;
  border: 1px solid #dcdcdc;
  box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
  transition: opacity 200ms ease-in-out;
  transition-property: opacity, transform;
  opacity: 0;
  transform: translate(0, 100%);
  transform: translate(0, calc(100% + 20px)) scale(0.9);
  z-index: -1;
  width: 200px;
  text-overflow: ellipsis;
  text-decoration: none;
  overflow: hidden;
`;

const dropdown_active = _css`
  left: -42px;
  opacity: 1;
  transform: translate(0, 100%) scale(1);
  z-index: 999;
  max-height: 300px;
  overflow-y: scroll;
`;

const dropdown_options = _css`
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
`;

export default Button;
