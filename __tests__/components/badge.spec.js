import React from 'react';
import renderer from 'react-test-renderer';

import Badge from '../../app/javascript/components/badge.js';

jest.mock('../../app/javascript/components/badge.module.scss', () => "");

describe('Badge', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Badge />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
