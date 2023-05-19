import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import Icon from '../../../app/javascript/components/core/icon';

jest.mock('../../../app/javascript/components/core/icon.module.scss', () => "");


describe('Icon', () => {

  it('renders correctly', () => {
    const component = renderer.create(<Icon  />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('when icon type is object', () => {
    const component = renderer.create(<Icon icon={{name: ''}}/>).toJSON();
    expect(component).toMatchSnapshot();
  })
  it('when icon type is not object', () => {
    const component = renderer.create(<Icon icon="" />).toJSON();
    expect(component).toMatchSnapshot();
  })
});
