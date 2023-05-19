import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Component from '../../../app/javascript/components/core/select';
jest.mock('../../../app/javascript/components/core/overlay.module.scss', () => "");

describe('Select', () => {
  const defaultProps = {
    options:[{key:'', value:''}],
    option: {key:'', value:''},
    onChange: ()=>{}
  }

  it('renders correctly', () => {
    const component = renderer.create(<Component  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });


  it('when useGroups = true', () => {
    const component = renderer.create(<Component  {...defaultProps} useGroups={true} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when useGroups = false', () => {
    const component = renderer.create(<Component  {...defaultProps} useGroups={false} />).toJSON();
    expect(component).toMatchSnapshot();
  });



  it('onChange', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Component  
       {...defaultProps} 
        onChange={spy()}
      />)
      fireEvent.change(getByTestId('select'))
    expect(spy).toBeCalled();
  });

});
