import React from 'react';
import renderer from 'react-test-renderer';
import {render, screen, fireEvent, getByTestId } from '@testing-library/react';
import {chain, result, omit } from 'underscore';

import KmSelect  from '../../app/javascript/components/km_select';

// common imports and mocks
import '@testing-library/jest-dom'
import '@testing-library/jest-dom'
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));
jest.mock('material-icons-react', () => "MaterialIcon");

jest.mock('../../app/javascript/components/km_select.module.scss', () => '');


describe('KmSelect', () => {
  const props = {
    options:[{key:'', value:'', name:''}],
    containerClass: 'select-container',
    defaultLabel:'test',
    useGroup:false,
    setSelectedItem:{key:'', value:''}

  };

  const selectProps = omit(
    props,
    'defaultLabel',
    'options',
    'containerClass'
  );

  it('renders correctly', () => {
    const component = renderer.create(<KmSelect {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when useGroups = true', () => {
    const component = renderer.create(<KmSelect {...props}  useGroup={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when useGroups = true', () => {
    const component = renderer.create(<KmSelect {...props} 
      useGroup={true}  
       defaultLabel ="label" 
      _renderOptGroups={jest.fn()}
      _renderOptions={jest.fn()}
      setSelectedItem={jest.fn()}
      />).toJSON();
    expect(component).toMatchSnapshot();
  });


  it('onChange', () => {
    const spy = jest.fn();
    const {queryByTestId} = render(<KmSelect 
      {...props} onChange={spy()}
     />);
    fireEvent.change(queryByTestId('select-el'));
    expect(spy).toBeCalled();
  });


});
