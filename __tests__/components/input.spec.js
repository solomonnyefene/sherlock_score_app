import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Input  from '../../app/javascript/components/input';
jest.mock('../../app/javascript/components/input.module.scss', () => '');

  it('Input', () => {
    const component = renderer.create(<Input />).toJSON();
    expect(component).toMatchSnapshot();
  });
