import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';

import EditableText from '../../app/javascript/components/editable_text';

jest.mock('../../app/javascript/components/core/icon.module.scss', () => "");
jest.mock('../../app/javascript/components/editable_text.module.scss', () => "");

describe('Card', () => {
  const props = {
    text:'test'
  }
  it('renders correctly when input is disabled', () => {
    const component = renderer.create(<EditableText
         {...props}
         disabled={true}

         />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('renders correctly when input is not disabled', () => {
    const component = renderer.create(<EditableText
         {...props}
         disabled={false}
         />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onclick', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<EditableText 
        {...props}
        onClick={spy()}
        disabled={false}
    />)
    fireEvent.click(getByTestId('el'));
    expect(spy).toBeCalled()
  });

  it('onKeyPress', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<EditableText 
        {...props}
        onKeyPress={spy()}
    />)
    fireEvent.keyPress(getByTestId('input'));
  });

  it('onKeyUp', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<EditableText 
        {...props}
        onKeyUp={spy()}
        disabled={false}
    />)
    fireEvent.keyUp(getByTestId('input'));
  });

  it('onChange', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<EditableText 
        {...props}
        text="test"
        onChange={spy()}
        disabled={false}
    />)
    fireEvent.change(getByTestId('input'));
  });

});
