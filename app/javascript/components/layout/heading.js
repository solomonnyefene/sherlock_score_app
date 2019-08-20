import React from 'react';
import { css } from 'components/styling';

const header = css`
  align-items: center;
  background-color: #fff;
  border-bottom: 1px solid #dcdcdc;
  display: flex;
  height: 80px;
  padding-left: 32px;
`;

const large = css`
  height: 100px;
`;

const Heading = ({ children, size = 'medium' }) => {
  const styles = [header];
  if (size === 'large') styles.push(large);
  return (
    <div css={styles}>
      <h1
        css={css`
          color: #51596d;
          font-size: 20px;
        `}
      >
        {children}
      </h1>
    </div>
  );
};

export default Heading;
