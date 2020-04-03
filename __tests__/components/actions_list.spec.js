import ActionsList from '../../app/javascript/features/actions/components/index';
import React from 'react';
import renderer from 'react-test-renderer';
import { UserContext } from '../../app/javascript/lib/context';

jest.mock(
  '../../app/javascript/components/access_warning',
  () => 'AccessWarning'
);
jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock('../../app/javascript/components/dialog', () => 'Dialog');
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/page_title', () => 'pagetitle');
jest.mock(
  '../../app/javascript/features/actions/components/index/actions_cards',
  () => 'Cards'
);
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));

const action = {
  channel: 'test',
  filter_type: 'score',
  frequency: 'realtime',
  id: 1,
  live: true,
  name: 'Test',
};

const defaultProps = {
  deleteAction: jest.fn(),
  loading: false,
  actions: [action],
};

const renderComponent = (props) => (
  <UserContext.Provider value={{ features: {} }}>
    <ActionsList {...defaultProps} {...props} />
  </UserContext.Provider>
);

describe('ActionsList', () => {
  describe('when loading is true', () => {
    it('renders the table a loading state', () => {
      const component = renderer
        .create(renderComponent({ loading: true }))
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('when there are no actions', () => {
    it('renders the empty state', () => {
      const component = renderer
        .create(renderComponent({ actions: [] }))
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  it('renders the table with data and loading state equal to false', () => {
    const component = renderer
      .create(renderComponent({ actions: [] }))
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
