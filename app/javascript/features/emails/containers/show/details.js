import React from 'react';

import Details from 'features/emails/components/show/details';

export default ({ id, history, location }) => {
  return <Details id="new" history={history} isEdit />;
};
