import React from 'react';
import renderer from 'react-test-renderer';

import {Badges} from '../../app/javascript/components/badges';
jest.mock('../../app/javascript/components/badge.module.scss', () => "");

describe('Badges', () => {
    const props = {
        data:[{id:''}],
        text:'test'
    }
  it('renders correctly', () => {
    const component = renderer.create(<Badges {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
