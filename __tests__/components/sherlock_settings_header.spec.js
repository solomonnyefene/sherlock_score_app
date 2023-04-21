import React from 'react';
import renderer from 'react-test-renderer';
import SherlockSettingsHeader  from '../../app/javascript/components/sherlock_settings_header';

jest.mock('../../app/javascript/components/page_title', () => 'PageTitle');
jest.mock('../../app/javascript/components/page_header', () => 'PageHeader');
jest.mock('../../app/javascript/components/sherlock_settings_header', () => 'SherlockSettingsHeader ');

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('../../app/javascript/components/sherlock_settings_owner.module.scss', () => ({}));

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
      .create(<SherlockSettingsHeader />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
