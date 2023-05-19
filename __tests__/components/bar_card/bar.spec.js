import React from 'react';
import renderer from 'react-test-renderer';

import Bar from '../../../app/javascript/components/bar_card/components/bar';
jest.mock('../../../app/javascript/lib/ui_common/score_theme.module.scss', () =>"");


describe('Bar', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Bar  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
