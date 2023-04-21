import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/sidebar';
jest.mock('../../app/javascript/components/sidebar', () => "");


describe('Show filter button', () => {
  const props = {
    items: [{key: '', name:''}]
  }
  it('renders correctly', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
