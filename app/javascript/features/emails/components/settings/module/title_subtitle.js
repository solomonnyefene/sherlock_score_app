import React from 'react';
import PropTypes from 'prop-types';

import Subheading from 'components/subheading';

const TitleSubtitle = ({ title, moduleName, subtitle, link }) => {
  return (
    <Container>
      <TitleContainer>
        <Title>{title}</Title>
        <ModuleName>&nbsp;&nbsp;/&nbsp;&nbsp;{moduleName}</ModuleName>
      </TitleContainer>
      <Subtitle>{subtitle}</Subtitle>
      {link && <Link href={link}>&nbsp;Learn more</Link>}
    </Container>
  );
};

TitleSubtitle.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  link: PropTypes.string
};

const Container = props => <div css={{}} {...props} />;

const TitleContainer = props => (
  <div css={{ display: 'flex', alignItems: 'center' }} {...props} />
);

const Title = props => (
  <Subheading css={{ margin: '30px 0 15px', color: '#4a90e1' }} {...props} />
);

const ModuleName = props => (
  <Subheading css={{ margin: '30px 0 15px' }} {...props} />
);

const Subtitle = props => <span css={{ fontSize: '14px' }} {...props} />;

const Link = props => (
  <a
    css={{ fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}
    {...props}
  />
);

export default TitleSubtitle;
