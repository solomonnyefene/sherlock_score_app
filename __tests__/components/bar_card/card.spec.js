import React from 'react';
import renderer from 'react-test-renderer';

import Card from '../../../app/javascript/components/bar_card/components/card';
jest.mock('../../../app/javascript/features/humanize/components/humanize.module.scss', () =>"");
jest.mock('../../../app/javascript/features/humanize/containers/humanize', () =>"Humanize");
jest.mock('../../../app/javascript/components/body', () =>"Body");


describe('Card', () => {
    const props = {
        value:'test',
        data:{key:{}, info:{}},
        scope:'group'
    }
  it('renders correctly', () => {
    const component = renderer.create(<Card  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
