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
    ref:{},
    expanded:false,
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

  it('when searchable', () => {
    const component = renderer.create(<Select {...defaultProps} searchable={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when checkable', () => {
    const component = renderer.create(<Select {...defaultProps} checkable={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onChange', async () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Select 
      {...defaultProps} 
        onClick={spy()}
       />);
    fireEvent.click(getByTestId('label'));
    expect(spy).toBeCalled();
  });

  it('onHover', async () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Select 
      {...defaultProps} 
         onHover={spy()}
       />);
    fireEvent.mouseOver(getByTestId('label'));
    expect(spy).toBeCalled();
  });

  it('onClick', async () => {
    const spy = jest.fn();
    const {getAllByRole} = render(<Select
      {...defaultProps} 
      onClick={spy()}
       />);
    fireEvent.click(getAllByRole('listitem')[0]);
    expect(spy).toBeCalled();
  });

  it('Anchor click', async () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Select
      {...defaultProps} 
      action='test'
      onClick={spy()}
       />);
    fireEvent.click(getByTestId('anchor'));
    expect(spy).toBeCalled();
  });

  it('multiple onClick actions on link', async () => {
    const spy = jest.fn();
    const {getAllByTestId} = render(<Select
      {...defaultProps} 
      onClick={spy()}
      actions={['1', '2']}
       />);
    fireEvent.click(getAllByTestId('link')[0]);
    expect(spy).toBeCalled();
  });
});
