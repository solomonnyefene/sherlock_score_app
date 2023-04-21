import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import RadioList from '../../app/javascript/components/radio_list';
jest.mock('../../app/javascript/components/core/radio.js', () => 'Radio');

describe('Radio list', () => {
  const defaultProps = {
    value:'',
    options: [{name:'', key:'', label:''}]
  }

  it('renders correctly', () => {
    const component = renderer.create(<RadioList  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
