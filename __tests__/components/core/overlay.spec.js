import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Overlay from '../../../app/javascript/components/core/overlay';
jest.mock('../../../app/javascript/components/core/overlay.module.scss', () => "");

describe('Overlay', () => {
  const defaultProps = {
    children:''
  }

  it('renders correctly', () => {
    const component = renderer.create(<Overlay  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
