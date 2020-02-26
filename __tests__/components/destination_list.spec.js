import { DestinationList } from '../../app/javascript/routes/destinations/list/index';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/api', () => ({}));
jest.mock(
  '../../app/javascript/components/notification/error',
  () => 'Failure'
);
jest.mock(
  '../../app/javascript/components/destination_card',
  () => 'DestinationCard'
);
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/page_title', () => 'PageTitle');
jest.mock('../../app/javascript/features/current_product/store', () => ({
  id: 1
}));
jest.mock('../../app/javascript/routes/destinations/providers', () =>
  jest.fn(() => [{ name: 'slack' }])
);

describe('DestinationList', () => {
  describe('without any props', () => {
    it('renders an empty view', () => {
      const component = renderer.create(<DestinationList />).toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with an authorization', () => {
    it('renders a Destination', () => {
      const authorizations = { slack: { id: 1 } };
      const component = renderer
        .create(
          <DestinationList authorizationsByIntegration={authorizations} />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with a permissions error in the URL query parameter', () => {
    it('renders the error', () => {
      const location = { search: '?error=invalid_permissions' };
      const component = renderer
        .create(<DestinationList location={location} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with a plans error in the URL query parameter', () => {
    it('renders the error', () => {
      const location = { search: '?error=invalid_plan' };
      const component = renderer
        .create(<DestinationList location={location} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with an unknown error in the URL query parameter', () => {
    it('renders the error', () => {
      const location = { search: '?error=unknown' };
      const component = renderer
        .create(<DestinationList location={location} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
