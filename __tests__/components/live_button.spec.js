import {LiveButton} from '../../app/javascript/components/live_button';

import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');


describe('Title', () => {
  it('renders correctly', () => {
    const component = renderer.create(<LiveButton />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
