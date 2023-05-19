import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/show_filters_button';
jest.mock('../../app/javascript/components/show_filters_button.module.scss', () => '')



describe('Sidebar', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Component label="test"  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
