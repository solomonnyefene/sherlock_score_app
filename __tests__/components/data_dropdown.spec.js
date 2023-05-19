import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Button from '../../app/javascript/components/data_dropdown';

jest.mock('material-icons-react', () => "MaterialIcon");

describe('DeleteButton', () => {
  const props = {
   options:{
    category:['']
   }
  };

  it('renders correctly', () => {
    const component = render(
        <Button  {...props} />
    );
    expect(component).toMatchSnapshot();
  });

});
