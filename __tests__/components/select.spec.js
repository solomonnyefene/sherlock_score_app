import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import { noop } from 'lodash';
import Select from '../../app/javascript/components/select';
jest.mock('../../app/javascript/components/search-field', () => "SearchField");
jest.mock('../../app/javascript/components/select.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.js', () => "TextInput");

jest.mock('../../app/javascript/components/search-field.module.scss', () => "");
jest.mock('../../app/javascript/components/core/text_input.module.scss', () => "");

jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('react-router-dom', () => ({ Link: () => 'Link' }));

describe('select', () => {
  const defaultProps = {
    value: '',
    options: [{key:'', name:'', label:''}],
    action: '',
    actions: [{name:'', value:''}],
    onChange: noop,
    valueClass: '',
    containerClass: '',
    showDropdownArrow: true,
    openLeft: true,
    dropdownArrowColor: '#000',
    searchable: true,
    labelClickHandler: null
  }
  
  it('select component', () => {
    const component = renderer.create(<Select {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
