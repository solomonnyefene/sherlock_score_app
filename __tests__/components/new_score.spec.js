import NewScore from '../../app/javascript/features/users/components/index/index';

jest.mock(
    '../../app/javascript/components/activity_table/containers/activity_table',
    () => 'ActivityTable'
);
jest.mock(
  '../../app/javascript/features/segments/containers/new/new',
  () => 'NewContainer'
);
jest.mock(
  '../../app/javascript/features/segmentation/containers/index',
  () => 'Segmentation'
);
jest.mock('../../app/javascript/features/breakdown_table', () => ({
  BreakdownTable: 'BreakdownTable'
}));
jest.mock('../../app/javascript/components/configure_profile_button', () => ({
  ConfigureProfileButton: 'ConfigureProfileButton'
}));
jest.mock(
  '../../app/javascript/features/users/containers/index/stats',
  () => 'Stats'
);
jest.mock(
  '../../app/javascript/components/modal',
  () => 'Modal'
);
jest.mock(
  '../../app/javascript/components/segments_menu',
  () => 'SegmentsMenu'
);
jest.mock(
  '../../app/javascript/components/page_title',
  () => 'PageTittle'
);
jest.mock(
  '../../app/javascript/components/segment_title',
  () => 'SegmentTittle'
);
jest.mock(
  '../../app/javascript/components/loading',
  () => 'Loading'
);
jest.mock(
  '../../app/javascript/features/users/containers/index/users_table',
  () => 'UsersTable'
);
jest.mock(
'../../app/javascript/components/card.module.scss',
() => ({})
);
jest.mock(
  '../../app/javascript/components/page_header.module.scss',
  () => ({})
  );
jest.mock(
'../../app/javascript/components/menu_dropdown.module.scss',
() => ({})
);
jest.mock(
  '../../app/javascript/features/users/components/index/index.module.scss',
  () => ({})
);
jest.mock(
'../../app/javascript/components/show_filters_button.module.scss',
() => ({})
);
jest.mock(
'../../app/javascript/components/tabbed_view.module.scss',
() => ({})
);
jest.mock(
  '../../app/javascript/components/toggle_menu.module.scss',
  () => ({})
  );
jest.mock(
  '../../app/javascript/features/segments/containers/edit/edit',
  () => 'Edit'
);
  
jest.mock(
  '../../app/javascript/features/global_search/containers/index',
  () => 'GlobalSearch'
);

import React from 'react';
import renderer from 'react-test-renderer';



describe('UserSegments', () => {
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

  describe('New score', () => {
    it('renders the loading component', () => {
      const component = renderer
        .create(
            <NewScore  />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
