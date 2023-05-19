import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import LoadingDots  from '../../app/javascript/components/loading_dots';
jest.mock('../../app/javascript/components/loading_dots.module.scss', () => '');

  it('LoadingDots', () => {
    const component = renderer.create(<LoadingDots />).toJSON();
    expect(component).toMatchSnapshot();
  });
