import Button from 'components/button_with_icon';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import PlanUpgradeModal from '../../../../../components/plan_upgrade_modal';
import React from 'react';
import { AccountContext } from '../../../../../lib/context';
import { track } from 'util/track';
import { withRouter } from 'react-router-dom';

export default withRouter(({ history }) => {
  const [showUpgradeModal, setShowUpgradeModal] = React.useState(false);
  const { limits } = React.useContext(AccountContext);
  const count = limits && limits.scores.count;
  const limited = limits && limits.scores.limited;

  return (
    <>
      <PageHeader
        actions={[
          <Button
            key="new"
            onClick={() => {
              // if (limited) {
              //   setShowUpgradeModal(true);
              // } else {
              track('Score created');
              history.push('/scores/new');
              // }
            }}
            varienty="primary"
          >
            + New Score Profile
          </Button>
        ]}
        title={<PageTitle value="Score Profiles" />}
      />
      <PlanUpgradeModal
        open={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        title={`Your plan is limited to ${count} scoring profiles`}
      />
    </>
  );
});
