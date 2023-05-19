import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import TruncatedText from '../../app/javascript/components/truncated_text';
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', ()=> '')
jest.mock('../../app/javascript/components/truncated_text.module.scss', ()=> '')
jest.mock('../../app/javascript/components/core/tooltip_button.js', ()=> 'TooltipButton')

describe('Truncated text', () => {
  const props = {
    title: '',
    hrerProps:{href:''},
    href:'',
    value:''
 }
  it('renders correctly', () => {
    const component = renderer.create(<TruncatedText  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
