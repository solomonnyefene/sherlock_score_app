// import { Index as AccountSegments } from '../../app/javascript/features/accounts/components';
import Accounts from '../../app/javascript/features/accounts/containers/index/index';
import React from 'react';
import renderer from 'react-test-renderer';
   
import { AccountContext } from '../../app/javascript/lib/context';

jest.mock(
  '../../app/javascript/components/activity_table/containers/activity_table',
  () => 'ActivityTable'
);
jest.mock('../../app/javascript/components/card', () => 'Card');
jest.mock('../../app/javascript/lib/stores/collection', () => 'Collection');


jest.mock('../../app/javascript/components/configure_profile_button', () => ({
  ConfigureProfileButton: 'ConfigureProfileButton'
}));
jest.mock('../../app/javascript/components/dialog', () => 'Dialog');
jest.mock('../../app/javascript/components/loading', () => 'Loading');
jest.mock('../../app/javascript/features/accounts/containers/index/index', () => 'AccountSegments');

jest.mock(
  '../../app/javascript/components/menu_dropdown',
  () => 'MenuDropdown'
);
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/page_title', () => 'PageTitle');
jest.mock(
  '../../app/javascript/components/plan_upgrade_modal',
  () => 'PlanUpgradeModal'
);
jest.mock(
  '../../app/javascript/components/segment_title',
  () => 'SegmentTitle'
);
jest.mock(
  '../../app/javascript/components/segments_menu',
  () => 'SegmentsMenu'
);
jest.mock(
  '../../app/javascript/components/show_filters_button',
  () => 'ShowFiltersButton'
);
jest.mock('../../app/javascript/components/toggle_menu', () => 'ToggleMenu');
jest.mock('../../app/javascript/features/breakdown_table', () => ({
  BreakdownTable: 'BreakdownTable'
}));
jest.mock(
  '../../app/javascript/features/global_search/containers/index',
  () => 'GlobalSearch'
);
jest.mock(
  '../../app/javascript/features/segmentation/containers',
  () => 'Segmentation'
);
jest.mock(
  '../../app/javascript/features/segments/containers/edit/edit',
  () => 'Edit'
);
jest.mock(
  '../../app/javascript/features/segments/containers/new/new',
  () => 'NewContainer'
);
jest.mock(
  '../../app/javascript/features/accounts/containers/index/stats',
  () => 'Stats'
);
jest.mock(
  '../../app/javascript/features/accounts/containers/index/accounts_table',
  () => 'AccountsTable'
);
jest.mock('../../app/javascript/util/track', () => ({ track: jest.fn() }));
jest.mock(
  '../../app/javascript/features/accounts/containers/index/index.module.scss',
  () => ({})
);
jest.mock(
  '../../app/javascript/components/tabbed_view.module.scss',
  () => ({})
);

describe('AccountSegments', () => {
  const defaultProps = {
    by: 'name',
    hasActivation: false,
    scoreId: 1,
    scoreName: 'Score',
    segments: [{ id: 1 }],
    selectedSegmentId: 1,
    totalActiveCount: 1,
    totalCount: 1
  };

  describe('Segments', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(
          <AccountContext.Provider
            value={{ limits: { segments: { count: 1, limited: false } } }}
          >
            <Accounts {...{ ...defaultProps  }} />
          </AccountContext.Provider>
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
    it('When totalCount is missing', () => {
      const component = renderer
        .create(
          <AccountContext.Provider
            value={{ limits: { segments: { count: 1, limited: false } } }}
          >
            <Accounts {...{ ...defaultProps, totalCount: undefined }} />
          </AccountContext.Provider>
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
 
});
