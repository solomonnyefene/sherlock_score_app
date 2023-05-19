import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId, getByRole } from '@testing-library/react';
import '@testing-library/jest-dom'

import Slider from '../../app/javascript/components/slider';
jest.mock('../../app/javascript/components/slider.module.scss', () => "");
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => "");
jest.mock('../../app/javascript/components/text_editor.js', () => "TextEditor");
jest.mock('react-modal', () => "Modal");

describe('Signature edit modal', () => {
 const props = {
    trackLabels: [''],
    children:{},
    step:1
 }
  it('renders correctly', () => {
    const component = renderer.create(<Slider  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('it disables input', () => {
    const {getByTestId} =  render(<Slider {...props}  disabled={true} />);
    expect(getByTestId('input')).toBeDisabled();
  });

  it('Input actions', () => {
    const spy =  jest.fn();
    const {getByTestId} =  render(<Slider {...props} 
         onInput={spy()}
        _updateValue={jest.fn()}
       disabled={true} />);
    fireEvent.input(getByTestId('input'))
    fireEvent.blur(getByTestId('input'))

    expect(spy).toBeCalled();
  });
});
