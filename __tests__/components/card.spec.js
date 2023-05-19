import React from 'react';
import renderer from 'react-test-renderer';

import Card from '../../app/javascript/components/card';

jest.mock('../../app/javascript/components/card.module.scss', () => "");

describe('Card', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Card />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
