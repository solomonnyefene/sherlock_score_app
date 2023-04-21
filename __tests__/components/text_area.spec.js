import React from 'react';
import renderer from 'react-test-renderer';
import TextArea from '../../app/javascript/components/text_area';

describe('TextArea', () => {

  it('renders correctly', () => {
    const component = renderer.create(<TextArea />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
