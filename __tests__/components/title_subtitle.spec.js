import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/title_subtitle';

describe('Title subtitle', () => {
  const props = {
    title: '',
    subtitle:''
  }
  it('renders correctly', () => {
    const component = renderer.create(<Component  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
