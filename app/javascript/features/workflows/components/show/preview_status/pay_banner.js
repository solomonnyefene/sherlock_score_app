import React from 'react';
import { Link } from 'react-router-dom';

import Button from 'components/button_with_icon';
import Subheading from 'components/subheading';
import theme from '../../../../../theme';
import { ExternalLink } from '../../../../../components/external_link';

export default () => (
  <Container>
    <Subheading css={{ textAlign: 'center' }}>
      Premium workflows are only available in Mycroft or higher plans
    </Subheading>
    <Link to="/my-account/plans">
      <Button css={{ margin: '1rem 0' }} varienty="primary">
        View Plans
      </Button>
    </Link>
    <ExternalLink to="https://support.sherlockscore.com/en/">
      Questions? Contact us
    </ExternalLink>
  </Container>
);

const Container = props => (
  <div
    css={{
      alignItems: 'center',
      background: theme.colors.alternateContentBackground,
      border: `2px solid ${theme.colors.accentBackground}`,
      borderRadius: 5,
      display: 'flex',
      flexDirection: 'column',
      padding: 20
    }}
    {...props}
  />
);
