import React from 'react';
import { Link } from 'react-router-dom';

import Body from '../../../../../components/body';
import Button from 'components/button_with_icon';
import Title from 'components/title';
import pattern from '../../../../../../assets/images/fadedpattern.png';
import theme from '../../../../../theme';
import { ExternalLink } from '../../../../../components/external_link';

export default () => (
  <Container>
    <Content>
      <Title>Automate your work and achieve more with premium actions</Title>
      <Body css={{ marginBottom: 30 }}>
        Premium actions available in <strong>Mycroft</strong> and higher plans
      </Body>
      <Link to="/my-account/plans">
        <Button
          css={{ padding: '10px 40px', marginBottom: 10 }}
          variant="primary"
        >
          View Plans
        </Button>
      </Link>
      <Body>
        <ExternalLink to="https://support.sherlockscore.com/en/">
          Questions? Contact us
        </ExternalLink>
      </Body>
    </Content>
  </Container>
);

const Container = (props) => (
  <div
    css={{
      backgroundColor: theme.colors.accentBackground,
      backgroundImage: `url(${pattern})`,
      backgroundSize: 700,
      border: `2px solid ${theme.colors.accentBackground}`,
      borderRadius: 5,
      display: 'flex',
      flexDirection: 'column',
      margin: '0 32px 30px',
    }}
    {...props}
  />
);

const Content = (props) => (
  <div
    css={{
      backgroundColor: theme.colors.alternateContentBackground,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-evenly',
      padding: '3rem',
      width: '50%',
    }}
    {...props}
  />
);
