import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Paginator  from '../../app/javascript/components/paginator';
jest.mock('../../app/javascript/components/paginator.module.scss', () => '');
jest.mock('../../app/javascript/components/pagination.module.scss', () => '');
jest.mock('../../app/javascript/components/pagination', () => 'Pagination');

describe('Pagination', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Paginator  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
