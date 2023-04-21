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
    showNavigation : false
  };

  it('renders correctly', () => {
    const component = renderer.create(<PageHeader {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it("renders nav links", () => {
    const { getByTestId } = render(<PageHeader {...defaultProps} showNavigation={true}
        />);
    expect(getByTestId("links-wrap")).toBeTruthy();
  });

  it("it renders actions", () => {
    const { getByTestId } = render(<PageHeader {...defaultProps}
        />);
    expect(getByTestId("actions")).not.toBeInTheDocument;
  });

});
