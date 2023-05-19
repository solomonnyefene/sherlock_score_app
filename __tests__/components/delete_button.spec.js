import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'


import Component  from '../../app/javascript/components/delete_button';
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

describe('DeleteButton', () => {
  const props = {
     context:{},
     emoji:'',
     title:'',
     text:'',
     linkLabel:'',
     link:'',
     disabled:false,
     secondary:'',
     href:''
  };

  it('renders correctly', () => {
    const component = render(
        <Component {...props}/>
    );
    expect(component).toMatchSnapshot();
  });

  it('onClick', () => {
    const spy = jest.fn();
    const {getByRole} = render(<Component
      onClick={spy()}
      onComplete={spy()}
    />);
        
    fireEvent.change(getByRole('button'));
    expect(spy).toBeCalled();
  });


});
