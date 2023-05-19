import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Notice from '../../../app/javascript/components/core/notice';
import { isEqual, omit, pick } from 'underscore';

jest.mock('../../../app/javascript/components/core/icon.module.scss', () => "");
jest.mock('../../../app/javascript/components/core/icon', () => "Icon");


describe('Notice', () => {
  const defaultProps = {
    value:'',
    message:'testing',
  }

  it('renders correctly', () => {
    const component = renderer.create(<Notice {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when type error', () => {
    const component = renderer.create(<Notice {...defaultProps} type="error" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when type success', () => {
    const component = renderer.create(<Notice {...defaultProps} type="success" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when type success', () => {
    const component = renderer.create(<Notice {...defaultProps} type="alert" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when type danger', () => {
    const component = renderer.create(<Notice {...defaultProps} type="danger" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when type wait', () => {
    const component = renderer.create(<Notice {...defaultProps} type="wait" />).toJSON();
    expect(component).toMatchSnapshot();
  });
  it('when type save', () => {
    const component = renderer.create(<Notice {...defaultProps} type="save" />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('handles onClose', () => {
    const spy = jest.fn();
    const {getByTestId} = render(<Notice  {...defaultProps} onClose={spy} />);
    fireEvent.click(getByTestId('close'));
    expect(spy).toBeCalled();
  });
  
});
