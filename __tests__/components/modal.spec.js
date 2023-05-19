import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import Modal from '../../app/javascript/components/modal';
import { waitForElement } from '@testing-library/react';
import ReactDOM from 'react-dom'

jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => "");
jest.mock('../../app/javascript/components/modal.module.scss', () => "");
jest.mock('react-outside-click-handler', () => 'OutsideClickHandler');
jest.mock('react-outside-click-handler', () => 'OutsideClickHandler');


describe('Modal', () => {

  const props = {
    title:'',
    message:'',  
  }


  it('renders correctly when not opened', () => {
    const component = renderer.create(<Modal  {...props}  opened={false} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
