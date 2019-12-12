import React from 'react';
import PropTypes from 'prop-types';

import Subheading from 'components/subheading';

const TitleSubtitle = ({ title, subtitle, link }) => {
  return (
    <Container>
      <Title>{title}</Title>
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

const Title = props => (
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
