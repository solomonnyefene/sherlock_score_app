import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Component from '../../../app/javascript/components/core/button_group';

jest.mock('../../../app/javascript/components/core/icon.module.scss', () => "");


// jest.mock('underscore', () => ({isArray: 'isArray'}));
// jest.mock('classnames', () => ({ classnames: () => ' classNames ' }));


describe('Icon', () => {
  
    const props = {
        cb: ()=> {},
        loading: false,
        buttonSize: 'small',
        inline: false,
        options:[
          {name:'', key:''}
        ],
        // selected:[{}],
        isArray: jest.fn()
    }

  it('renders correctly', () => {
    const component = renderer.create(<Component  />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when icon type is object', () => {
    const component = renderer.create(<Component {...props}/>).toJSON();
    expect(component).toMatchSnapshot();
  })


  it('onClick', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Component  
        {...props} 
        onClick={spy()}
      />)
      fireEvent.click(getByTestId('btn'))
    expect(spy).toBeCalled();
  });

});
