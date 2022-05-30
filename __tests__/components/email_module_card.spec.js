import React from 'react';
import renderer from 'react-test-renderer';
import  EmailModuleCard from '../../app/javascript/components/email_module_card';

import { render, fireEvent } from '@testing-library/react'; 

jest.mock('../../app/javascript/api', () => 'api');
jest.mock(
  '../../app/javascript/components/button_with_icon',
  () => 'ButtonWithIcon'
);

jest.mock(
 'react-toggle',() => 'Toggle'
);
jest.mock(
    '../../app/javascript/components/text_editor.js',
    () => 'TextEditor'
  );



const defaultProps = {
  scoreName: 'Test Profile',
  steps: [],
};

describe('EmailModuleard', () => {
  it('renders successfully', () => {
    const component = renderer
      .create(<EmailModuleCard {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});



