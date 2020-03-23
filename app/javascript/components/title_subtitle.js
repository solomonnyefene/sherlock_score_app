import React from 'react';
import PropTypes from 'prop-types';

import Subheading from 'components/subheading';

const TitleSubtitle = ({ title, moduleName, subtitle, link, scoreProfile }) => {
  return (
    <div>
      <div className="flex items-center pt-8">
        <Title>{title}</Title>
        {moduleName && (
          <ModuleName>&nbsp;&nbsp;/&nbsp;&nbsp;{moduleName}</ModuleName>
        )}
        {scoreProfile && (
          <div className="text-base text-gray-600 rounded border border-solid border-gray-600 px-2 ml-4 py-1">
            {scoreProfile}
          </div>
        )}
      </div>
      <span className="text-sm">{subtitle}</span>
      {link && (
        <a className="cursor-pointer font-bold text-sm" href={link}>
          &nbsp;Learn more
        </a>
      )}
    </div>
  );
};

TitleSubtitle.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  link: PropTypes.string,
  scoreProfile: PropTypes.string
};

const Title = props => (
  <Subheading className="font-bold mb-4 text-sherlockBlue" {...props} />
);

const ModuleName = props => <Subheading className="mb-4" {...props} />;

export default TitleSubtitle;
