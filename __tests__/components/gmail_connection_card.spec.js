import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {GmailConnectionCard} from '../../app/javascript/components/gmail_connection_card';
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('material-icons-react', () => "");
jest.mock('./../../public/drag.png', () => "drag");
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss',  () => '')
jest.mock('../../app/javascript/components/button_with_icon.module.scss',  () => '')


describe('GmailConnectionCard', () => {
  const props = {
   users:[{key:''}],
   loading:true,
   connected:true
  };

  it('renders correctly', () => {
    const component = renderer.create(<GmailConnectionCard {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
