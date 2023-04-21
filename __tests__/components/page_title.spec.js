import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import PageTitle  from '../../app/javascript/components/page_title';
jest.mock('../../app/javascript/components/truncated_text.js', () => 'TruncatedText');
jest.mock('../../app/javascript/components/badges', () => 'Badges');

jest.mock('../../app/javascript/components/page_title.module.scss', () => '');
jest.mock('../../app/javascript/components/core/icon.module.scss', () => '');

jest.mock('react-router-dom', () => ({ NavLink: () => 'AutosizeInput' }));

jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

describe('OwnerName', () => {
  const defaultProps = {
    title: 'test',
    scoreId:1
  };

  it('renders correctly', () => {
    const component = renderer.create(<PageTitle {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
