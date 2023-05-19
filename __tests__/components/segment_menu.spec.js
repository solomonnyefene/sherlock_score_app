import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/segments_menu';
jest.mock('../../app/javascript/components/filter_button', () => "FilterButton");
jest.mock('../../app/javascript/components/filter_section', () => "FilterSection");
jest.mock('../../app/javascript/components/segments_menu.module.scss', () => "");


// segments_menu.module.scss
// public/drag.png
jest.mock('material-icons-react', () => "");
jest.mock('./../../public/drag.png', () => "drag");

describe('Search filed', () => {

  it('renders correctly', () => {
    const component = renderer.create(<Component  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
