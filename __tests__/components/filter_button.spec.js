import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import FilterButton  from '../../app/javascript/components/filter_button';

jest.mock('../../app/javascript/components/page_header.module.scss', () => '');
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('material-icons-react', () => "");
jest.mock('./../../public/drag.png', () => "drag");
jest.mock('../../app/javascript/components/filter_section.module.scss',  () => '')


describe('FilterButton', () => {
  const props = {
    label:'',
  };

  it('renders correctly', () => {
    const component = renderer.create(<FilterButton {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
