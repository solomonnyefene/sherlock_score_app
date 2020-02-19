import Gravatar from 'react-gravatar';
import React from 'react';

const DEFAULT_URL = 'https://cdn.sherlockscore.com/images/yello_circle_bug.png';

const Avatar = ({ className, email, size = 35 }) => {
  const domain = `${email}`.split('@')[1];
  const [defaultUrl, setDefaultUrl] = React.useState(
    domain ? `https://logo.clearbit.com/${domain}` : DEFAULT_URL
  );
  const onError = () => setDefaultUrl(DEFAULT_URL);

  React.useEffect(() => {
    setDefaultUrl(`https://logo.clearbit.com/${domain}`);
  }, [domain]);

  return (
    <Gravatar
      className={className}
      css={{ borderRadius: '100%', marginRight: '1rem' }}
      default={defaultUrl}
      email={email}
      height={size}
      onError={onError}
      size={size}
      width={size}
    />
  );
};

export default Avatar;
