import { Index as UserSegments } from '../../../../app/javascript/features/users/components/index/index';
import React from 'react';
import renderer from 'react-test-renderer';
import { AccountContext } from '../../../app/javascript/lib/context';

jest.mock('../../../../app/javascript/components/card', () => 'Card');
jest.mock('../../../../app/javascript/components/button_with_icon', () => 'ButtonWIthIcon');
jest.mock('../../../../app/javascript/components/modal', () => 'Modal');


jest.mock(
  '../../../../app/javascript/components/activity_table/containers/activity_table',
  () => 'ActivityTable'
);


jest.mock('', () => '')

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

  describe('when the totalCount is missing', () => {
    it('renders the loading component', () => {
      const component = renderer
        .create(
          <AccountContext.Provider
            value={{ limits: { segments: { count: 1, limited: false } } }}
          >
            <UserSegments {...{ ...defaultProps, totalCount: undefined }} />
          </AccountContext.Provider>
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
