import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/toggle_menu';
jest.mock('../../app/javascript/components/toggle_menu.module.scss', ()=> '')

describe('Toggle menu', () => {
  const props = {
    menuOpen: true,
    toggleMenu:true
   }

  it('renders correctly', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onclick', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    const spy = jest.fn();
    const {getByTestId} = render(<Component {...props} toggleMenu={spy} />);
    fireEvent.click(getByTestId('btn'));

    expect(spy).toBeCalled();
  });

});
