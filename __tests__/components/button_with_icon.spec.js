import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom';
import Component from '../../app/javascript/components/button_with_icon';
jest.mock('material-icons-react', () => "MaterialIcon");

jest.mock('../../app/javascript/components/button_with_icon.module.scss',  () => '')
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss',  () => '')


describe('ButtonWIthIcon', () => {

  it('renders correctly', () => {
    const component = render(
      <Component   />
    );
    expect(component).toMatchSnapshot();
  });

});

