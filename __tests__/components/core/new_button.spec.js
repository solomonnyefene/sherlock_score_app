import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import NewButton from '../../../app/javascript/components/core/new_button';
jest.mock('../../../app/javascript/components/core/new_button.module.scss', () => "");
jest.mock('../../../app/javascript/components/core/new_button.module.scss', () => "");

describe('NewButton', () => {
  const defaultProps = {
    children:'',
  }

  it('renders correctly', () => {
    const component = renderer.create(<NewButton  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
