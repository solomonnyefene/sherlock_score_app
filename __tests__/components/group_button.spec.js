import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import GroupButton  from '../../app/javascript/components/group_button';
jest.mock('../../app/javascript/components/group_button.module.scss', () => '');
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

describe('GroupButtun', () => {
  const props = {
    buttons:[{
        key:'', value:''
    }]
  };

  it('renders correctly', () => {
    const component = renderer.create(<GroupButton {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onClick', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<GroupButton 
         {...props}
         onClick={spy()}/>);
    fireEvent.click(getByTestId('btn'));
    expect(spy).toBeCalled();
  });

});
