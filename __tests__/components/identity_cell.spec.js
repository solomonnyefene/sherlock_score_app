import React from 'react';
import renderer from 'react-test-renderer';
import { Identity } from '../../app/javascript/components/new_table/cells/identity';
import { MemoryRouter } from 'react-router-dom';

jest.mock('../../app/javascript/components/avatar', () => 'Avatar');
jest.mock('../../app/javascript/components/body', () => 'Body');
jest.mock(
  '../../app/javascript/components/external_profile_link',
  () => 'ExternalProfileLink'
);
jest.mock(
  '../../app/javascript/components/new_table/cells/identity.module.scss',
  () => ({})
);

const IdentityCell = (props) => (
  <MemoryRouter>
    <Identity {...props} />
  </MemoryRouter>
);

describe('IdentityCell', () => {
  const defaultProps = {
    scoresStore: {
      currentScoreId: 1,
    },
    value: {
      email: 'derek@sherlockscore.com',
      id: 1,
    },
  };

  it('renders correctly', () => {
    const component = renderer
      .create(<IdentityCell {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });

  describe('with a display name', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(
          <IdentityCell
            {...{
              ...defaultProps,
              value: { ...defaultProps.value, displayName: 'Display' },
            }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with a display name containing the account name', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(
          <IdentityCell
            {...{
              ...defaultProps,
              value: {
                ...defaultProps.value,
                display_name_with_group: 'Display (Account)',
              },
            }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with a tracking ID', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(
          <IdentityCell
            {...{
              ...defaultProps,
              value: {
                ...defaultProps.value,
                email: null,
                tracking_id: 'tracking_id',
              },
            }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('with none of the name traits', () => {
    it('renders correctly', () => {
      const component = renderer
        .create(
          <IdentityCell
            {...{
              ...defaultProps,
              value: { ...defaultProps.value, email: null },
            }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });
});
