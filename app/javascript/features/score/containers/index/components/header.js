import Button from 'components/button_with_icon';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import React from 'react';
import { track } from 'util/track';
import { withRouter } from 'react-router-dom';

export default withRouter(({ history }) => (
  <PageHeader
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
    title={<PageTitle value="Score Profiles" />}
  />
));
