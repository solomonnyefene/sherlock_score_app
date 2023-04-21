import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import BaseModal  from '../../app/javascript/modals/base_modal';

describe('Base modal', () => {

  it('renders correctly', () => {
    const component = renderer.create(<BaseModal />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
