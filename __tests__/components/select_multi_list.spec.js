import SelectMultilist from '../../app/javascript/components/select_multilist';

import React from 'react';
import renderer from 'react-test-renderer';

// jest.mock('../../app/javascript/components/button_with_icon', () => 'Button');
// jest.mock('../../app/javascript/components/badges', () => 'Badges');


describe('SegmentTitle', () => {
  it('renders correctly', () => {
    const component = renderer.create(<SelectMultilist />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
