import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/segments_menu';
jest.mock('../../app/javascript/components/filter_button', () => "FilterButton");
jest.mock('../../app/javascript/components/filter_section', () => "FilterSection");
jest.mock('../../app/javascript/components/segments_menu.module.scss', () => "");



jest.mock('material-icons-react', () => "");
jest.mock('./../../public/drag.png', () => "drag");
jest.mock('../../app/javascript/components/filter_section.js', () => "FilterSection");


describe('Search filed', () => {

  it('renders correctly', () => {
    const component = renderer.create(<Component  />).toJSON();
    expect(component).toMatchSnapshot();
  });

  
  // it('onDrag', async () => {
  //   const spy = jest.fn();
  //   const {getByTestId} = render(<Component
  //       onClick={spy()}
  //      />);
  //   fireEvent.click(getByTestId('filter-section'));
  //   expect(spy).toBeCalled();
  // });

});
