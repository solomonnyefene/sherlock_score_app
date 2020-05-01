import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

const TitleSubtitle = ({
  title,
  moduleName,
  subtitle,
  link,
  scoreProfile,
  titleLink,
}) => {
  return (
    <div>
      <div className="flex items-center pt-8 mb-2">
        {!moduleName ? (
          <h1 className="font-bold text-black text-xl">{title}</h1>
        ) : (
          <>
            <Link
              to={titleLink}
              className="leading-6 text-blue-600 text-xl underline"
            >
              {title}
            </Link>
            <h2 className="font-bold no-underline text-black text-xl">
              &nbsp;/&nbsp;
              {moduleName}
            </h2>
          </>
        )}
        {scoreProfile && (
          <div className="text-base text-gray-600 rounded border border-solid border-gray-600 px-2 ml-4 py-1">
            {scoreProfile}
          </div>
        )}
      </div>
      <span className="text-sm">{subtitle}</span>
      {link && (
        <a
          className="cursor-pointer font-bold text-sm"
          href={link}
          target="_blank"
        >
          &nbsp;Learn more
        </a>
      )}
    </div>
  );
};

TitleSubtitle.propTypes = {
  title: PropTypes.string.isRequired,
  moduleName: PropTypes.string,
  subtitle: PropTypes.string.isRequired,
  link: PropTypes.string,
  scoreProfile: PropTypes.string,
  titleLink: PropTypes.string,
};

export default TitleSubtitle;
