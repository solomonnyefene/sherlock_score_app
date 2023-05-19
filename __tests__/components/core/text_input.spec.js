import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Component from '../../../app/javascript/components/core/text_input';
jest.mock('../../../app/javascript/components/core/text_input.module.scss', () => "");
jest.mock('../../../app/javascript/util/keycodes.js', () => "Keycodes");

describe('Select', () => {
  const props = {
//    type:'text',
   loading:false
  }

  it('renders correctly', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });


  it('when loading = true', () => {
    const component = renderer.create(<Component  {...props} loading={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when input type = textarea', () => {
    const component = renderer.create(<Component
           multiline={true}
          {...props} type="textarea" />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('Actions', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Component  
       {...props} 
        onChange={spy()}
      />)
      fireEvent.change(getByTestId('input'))
      fireEvent.focus(getByTestId('input'))
      fireEvent.blur(getByTestId('input'))
      fireEvent.keyDown(getByTestId('input'))

    expect(spy).toBeCalled();
  });
});
