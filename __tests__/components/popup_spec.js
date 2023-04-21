import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Popup  from '../../app/javascript/components/popup';
jest.mock('react-router-dom', () => ({ NavLink: () => 'AutosizeInput' }));
jest.mock('../../app/javascript//modals//base_modal.js', () => "BaseModal");


describe('Popup', () => {
    
  it('renders correctly', () => {
    const component = renderer.create(<Popup  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
