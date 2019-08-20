import React from 'react';
import Title from 'components/title';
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
      <Title css={{ color: '#51596d' }}>
        {children}
      </Title>
    </div>
  );
};

export default Heading;
