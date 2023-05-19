import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Component from '../../../app/javascript/components/core/tooltip_button';
jest.mock('../../../app/javascript/components/core/tooltip_button.module.scss', () => "");

describe('TooltipButton', () => {
  const defaultProps = {
    title:''
  }

  it('renders correctly', () => {
    const component = renderer.create(<Component  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
