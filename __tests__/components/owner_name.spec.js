import React from 'react';
import renderer from 'react-test-renderer';
import {screen, render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom'

import { OwnerName } from '../../app/javascript/components/owner_name';

jest.mock('../../app/javascript/components/core/icon', () => 'Icon');
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));
jest.mock('react-tooltip', () => 'ReactTooltip');
jest.mock('react-select', () => 'Select');

describe('OwnerName', () => {
  const defaultProps = {
    name: 'Example Name',
    open: false,
    isPermitted: true
  };
  const noNameProps = {
    name: null
  }

  it('renders correctly', () => {
    const component = renderer.create(<OwnerName {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('renders select component', () => {
    const component = renderer.create(
      <OwnerName {...noNameProps} />
    ).toJSON();
    const element =  screen.getByTestId('select-container');
    expect(element).toBeInTheDocument()
  });
});
