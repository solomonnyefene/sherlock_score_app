import React from 'react';
import renderer from 'react-test-renderer';

import TextEditor from '../../app/javascript/components/text_editor';
jest.mock('draft-js/dist/Draft.css', () => '');
jest.mock('material-icons-react', () => '')
jest.mock('../../app/javascript/components/text_editor', () => 'DataDropdown');
jest.mock('../../app/javascript/components/link_input', () => 'LinkInput');
jest.mock('@fortawesome/react-fontawesome', () => 'FontAwesomeIcon');
jest.mock('draft-js', () => '');


describe('TextEditor', () => {
  it('renders correctly', () => {
    const component = renderer.create(<TextEditor  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
