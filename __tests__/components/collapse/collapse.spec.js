import React from 'react';
import renderer from 'react-test-renderer';

import Collapse from '../../../app/javascript/components/collapse/collapse';
jest.mock('../../../app/javascript/components/blank.module.scss', () => {});


describe('Collapse', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Collapse  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
