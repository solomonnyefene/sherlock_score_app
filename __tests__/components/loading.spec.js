import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Loading  from '../../app/javascript/components/loading';
jest.mock('../../app/javascript/components/spinner.gif', () => 'spinner');
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

describe('Loading', () => {
  const props = {
    loading:true
  };

  it('renders correctly', () => {
    const component = renderer.create(<Loading {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
