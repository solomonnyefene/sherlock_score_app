import React from 'react';
import renderer from 'react-test-renderer';
import { OwnerName } from '../../app/javascript/components/owner_name';

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock(
  '../../app/javascript/components/button_with_icon',
  () => 'ButtonIcon'
);
jest.mock('../../app/javascript/components/km_select', () => 'Select');
jest.mock('../../app/javascript/api', () => ({ get: () => [] }));
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));

describe('OwnerName', () => {
  const defaultProps = {
    name: 'Example Name',
    nameTrait: 'account_owner_name'
  };

  it('renders correctly', () => {
    const component = renderer.create(<OwnerName {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('renders correctly when no nameTrait is passed', () => {
    const { nameTrait, ...props } = defaultProps;
    const component = renderer.create(<OwnerName {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
