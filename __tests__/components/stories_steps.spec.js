import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {Steps}  from '../../app/javascript/components/stories_steps.js';

describe('Stories steps', () => {
  const props = {
    steps: ['test'],
  }
  it('renders steps', () => {
    const component = renderer.create(<Steps  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
