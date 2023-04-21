import React from 'react';
import renderer from 'react-test-renderer';
import { SherlockSettingsOwner } from '../../app/javascript/components/sherlock_settings_owner';

jest.mock('../../app/javascript/api', () => ({ get: () => {} }));
jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
jest.mock('../../app/javascript/components/page_title', () => 'PageTitle');
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/sherlock_settings_owner_automatic', () => 'SherlockSettingsOwnerAutomatic');
jest.mock('../../app/javascript/components/sherlock_settings_owner_manual', () => 'SherlockSettingsOwnerManual');

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('../../app/javascript/components/sherlock_settings_owner.module.scss', () => ({}));

jest.mock(
  '../../app/javascript/features/traits/stores/traits',
  () => 'traitsStore'
);
jest.mock('react-select', () => 'Select');
jest.mock('react-select', () => 'Select');
jest.mock('react-query', () => 'useQuery');
jest.mock('react-query', () => 'useMutate');


jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));


const defaultTraits = [
  { key: 'trait_1', label: 'trait_1' },
  { key: 'trait_2', label: 'trait_2' },
  { key: 'trait_3', label: 'trait_3' }
];

const defaultProps = {
  traits: defaultTraits,
  onChangeOwner: jest.fn()
};

describe('SherlockSettingsOwner', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<SherlockSettingsOwner {...defaultProps} {...defaultTraits} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
describe('SherlockSettingsOwner', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<SherlockSettingsOwner {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});