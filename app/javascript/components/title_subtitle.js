import React from 'react';
import PropTypes from 'prop-types';

import Subheading from 'components/subheading';

const TitleSubtitle = ({ link, subtitle, title }) => (
  <div>
    <Title>{title}</Title>
    <Subtitle>
      {subtitle}
      {link && <Link href={link}>&nbsp;Learn more</Link>}
    </Subtitle>
  </div>
);

TitleSubtitle.propTypes = {
  link: PropTypes.string,
  subtitle: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired
};

const Title = props => (
  <Subheading className="font-bold mb-4 mt-8" {...props} />
);

const Subtitle = props => <h5 className="text-sm" {...props} />;

const Link = props => (
  <a className="cursor-pointer text-sm font-bold" {...props} />
);

export default TitleSubtitle;
