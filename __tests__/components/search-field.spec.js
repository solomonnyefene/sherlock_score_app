import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import SearchField from '../../app/javascript/components/search-field';
jest.mock('../../app/javascript/components/core/text_input', () => "TextInput");

jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/lib/stores/index', () => "stores");

describe('Search filed', () => {

  it('renders correctly', () => {
    const component = renderer.create(<SearchField  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
