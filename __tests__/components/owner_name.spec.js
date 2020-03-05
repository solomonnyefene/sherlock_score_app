import React from 'react';
import renderer from 'react-test-renderer';
import { OwnerName } from '../../app/javascript/components/owner_name';

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');

describe('OwnerName', () => {
  const defaultProps = {
    name: 'Example Name',
    nameTrait: 'account_owner_name'
  };

  it('renders correctly', () => {
    const component = renderer.create(<OwnerName {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
