import React from 'react';
import renderer from 'react-test-renderer';
import { OwnerName } from '../../app/javascript/components/owner_name';

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));
jest.mock('react-tooltip', () => 'Tooltip');

describe('OwnerName', () => {
  const defaultProps = {
    name: 'Example Name'
  };

  it('renders correctly', () => {
    const component = renderer.create(<OwnerName {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('renders correctly when no name is passed', () => {
    const { name, ...props } = defaultProps;
    const component = renderer.create(<OwnerName {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
