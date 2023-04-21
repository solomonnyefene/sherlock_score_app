import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Component from '../../app/javascript/components/segment_title';
jest.mock('../../app/javascript/components/page_title.js', () => "PageTitle");
jest.mock('../../app/javascript/components/segment_title.module.scss', () => "");

describe('Search filed', () => {

  it('renders correctly', () => {
    const component = renderer.create(<Component  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
