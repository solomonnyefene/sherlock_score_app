import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Subheading from '../../app/javascript/components/subheading';

describe('Subheading', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Subheading />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
