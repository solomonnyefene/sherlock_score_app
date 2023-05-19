import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import PageHeader  from '../../app/javascript/components/page_header';
jest.mock('../../app/javascript/components/page_header.module.scss', () => '');
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

describe('OwnerName', () => {
  const defaultProps = {
    title: 'test',
    scoreId:1,
    showNavigation : false,
    actions:[''],
    links:['']
  };

  it('renders correctly', () => {
    const component = renderer.create(<PageHeader {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('with actions', () => {
    const component = renderer.create(<PageHeader {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('with navBar', () => {
    const component = renderer.create(<PageHeader 
        navbar={<div>navBar</div>}
      {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('with showNavigation', () => {
    const component = renderer.create(<PageHeader 
        navbar={<div>navBar</div>}
        showNavigation={true}
      {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
