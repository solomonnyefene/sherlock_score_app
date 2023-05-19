import React from 'react';
import renderer from 'react-test-renderer';

import {ConfigureProfileButton} from '../../app/javascript/components/configure_profile_button';
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => {});
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));

describe('ConfigureProfileButton', () => {
    const props = {
        currentScoreId:19,
        scoresStore: {}
    }
  it('renders correctly', () => {
    const component = renderer.create(<ConfigureProfileButton {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
