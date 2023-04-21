import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import Segments from '../../app/javascript/components/segments';
jest.mock('../../app/javascript/components/badge.js', () => "Badge");

jest.mock('../../app/javascript/features/segments/routes/helpers.js', () => "Helpers");
jest.mock('../../app/javascript/components/segments.module.scss', () => "");

jest.mock('../../app/javascript/components/badge.module.scss', () => "");
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => "");

describe('Segments', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Segments defaultProps  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
