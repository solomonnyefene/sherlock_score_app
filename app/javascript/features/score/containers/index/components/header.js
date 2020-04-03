import AccessWarning from 'components/access_warning';
import Button from 'components/button_with_icon';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import PlanUpgradeModal from '../../../../../components/plan_upgrade_modal';
import React from 'react';
import { AccountContext } from '../../../../../lib/context';
import { track } from 'util/track';
import { withRouter } from 'react-router-dom';
import { useRole } from 'lib/hooks/useRole';

const HeaderButton = ({ disabled, ...props }) => {
  const children = (
    <Button disabled={disabled} {...props}>
      + New Score Profile
    </Button>
  );

  return disabled ? (
    <AccessWarning
      action="create new score profiles"
      children={children}
      position="end"
    />
  ) : (
    children
  );
};

export default withRouter(({ history }) => {
  const [showUpgradeModal, setShowUpgradeModal] = React.useState(false);
  const {
    limits: { scores: { count, limited } = {} } = { scores: {} },
  } = React.useContext(AccountContext);
  const { checkPermission } = useRole();
  const hasPermissions = checkPermission('score:create');

  return (
    <>
      <PageHeader
        actions={[
          <HeaderButton
            disabled={!hasPermissions}
            key="new"
            onClick={() => {
              if (!hasPermissions) return;

              if (limited) {
                setShowUpgradeModal(true);
              } else {
                track('Score created');
                history.push('/scores/new');
              }
            }}
            variant="primary"
          />,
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
