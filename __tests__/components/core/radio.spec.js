import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Radio from '../../../app/javascript/components/core/radio';

describe('Radio', () => {
  const defaultProps = {
    value:'',
    options: [{name:'', key:'', label:''}]
  }

  it('renders correctly', () => {
    const component = renderer.create(<Radio  {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('onChange', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Radio  {...defaultProps} onChange={spy} />);
    fireEvent.click(getByTestId('el'))
    expect(spy).toBeCalled();
  });
 
});
