import React, { memo } from 'react';
import { withRouter } from 'react-router-dom';

import { track } from 'util/track';
import compose from 'lib/compose';

import PageTitle from 'components/page_title';
import PageHeader from 'components/page_header';
import Button from 'components/button_with_icon';

export default compose(
  withRouter,
  memo,
)(({ history }) => (
  <PageHeader
    box
    title={<PageTitle value="Score Profiles" />}
    actions={[
      <Button
        varienty="primary"
        key="new"
        onClick={() => {
          track('Score created');
          history.push('/scores/new');
        }}
      >
        + New Score Profile
      </Button>
    ]}
  />
));
