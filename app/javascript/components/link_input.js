import React, { useState } from 'react';

// import { css } from 'components/styling';
import { css } from './styling'
// import Button from '../../../acomponents/button_with_icon';
import Button from  './button_with_icon'



const LinkInput = ({ value, onClickApply }) => {
  const [inputValue, setInputValue] = useState(value || null);

  return (
    <Container>
      <Input
        data-testid="link-input"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />
      <Button
        data-testid="link-btn"
        variant={inputValue ? 'primary' : 'gray'}
        text="Apply"
        onClick={() => onClickApply(inputValue)}
        disabled={!inputValue}
        css={{
          minHeight: 0,
        }}
      />
    </Container>
  );
};

const Container = (props) => (
  <div
    css={css`
      position: absolute;
      display: flex;
      align-items: flex-end;
      bottom: -50px;
      background-color: #ffffff;
      border: 1px solid #dddddd;
      padding: 10px;

      > input {
        margin-right: 10px;
      }

      :before {
        content: '';
        width: 0px;
        height: 0px;
        position: absolute;
        border-left: 10px solid transparent;
        border-right: 10px solid transparent;
        border-top: 10px solid transparent;
        border-bottom: 10px solid #dddddd;
        left: 6.5%;
        top: -20px;
      }

      :after {
        content: '';
        width: 0px;
        height: 0px;
        position: absolute;
        border-left: 10px solid transparent;
        border-right: 10px solid transparent;
        border-top: 10px solid transparent;
        border-bottom: 10px solid #ffffff;
        left: 6.5%;
        top: -19px;
      }
    `}
    {...props}
  />
);

const Input = (props) => (
  <input
    css={{
      border: '0 solid #dddddd',
      borderBottomWidth: '1px',
      height: 'fit-content',
    }}
    {...props}
  />
);

export default LinkInput;
