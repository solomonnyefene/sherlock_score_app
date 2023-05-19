import React from 'react';
import renderer from 'react-test-renderer';

import Donut from '../../app/javascript/components/donut';
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");
jest.mock('../../app/javascript/components/donut.module.scss', () => "");
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', (theme) => "");


describe('Donut', () => {
    const props = {
        text:'',
        fill:''
    }
  it('renders correctly', () => {
    const component = renderer.create(<Donut />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when percent === null', () => {
    const component = renderer.create(<Donut percent={null} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when percent < 20', () => {
    const component = renderer.create(<Donut {...props} color="green" percent={12}/>).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('with filterColor', () => {
    const component = renderer.create(<Donut {...props} filterColor="green" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when showNum = true', () => {
    const component = renderer.create(<Donut {...props} showNUm={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when showNum = false', () => {
    const component = renderer.create(<Donut  {...props} showNUm={false} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
