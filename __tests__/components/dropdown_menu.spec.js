import Dropdown from '../../app/javascript/components/dropdown_menu';
import React from 'react';
import renderer from 'react-test-renderer';

describe('Dropdown', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<Dropdown label="Example label">Example content.</Dropdown>)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
