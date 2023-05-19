import React from 'react';
import renderer from 'react-test-renderer';

import Delta from '../../app/javascript/components/delta';
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");
jest.mock('../../app/javascript/components/delta.module.scss', () => "");

describe('Delta', () => {
    const props = {
        delta:'',
        period:'',
        formattedImprovement: jest.fn(),
        imporovement: jest.fn(),
   
    }
  it('renders correctly', () => {
    const component = renderer.create(<Delta  {...props}/>).toJSON();
    expect(component).toMatchSnapshot();
  });
});
