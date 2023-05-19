import {BulletList} from '../../app/javascript/components/bullet_list';
import React from 'react';
import renderer from 'react-test-renderer';

describe('BulletList', () => {
  const props = {
    steps:['']
  }
  it('renders correctly', () => {
    const component = renderer.create(<BulletList {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
