import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import SelectMultilist from '../../app/javascript/components/select_multilist';
jest.mock('../../app/javascript/components/select_multilist.module.scss', () => "");

jest.mock('material-icons-react', () => "");

describe('select_multilist', () => {
  
  it('renders correctly', () => {
    const component = renderer.create(<SelectMultilist   />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
