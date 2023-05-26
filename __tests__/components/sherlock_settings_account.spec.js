import React from 'react';
import renderer from 'react-test-renderer';
import { render, screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom';
import { inject } from 'mobx-react';

// import {ProductContext} from '../../app/javascript/lib/context';
// import Product from '../../app/javascript/models/product';

import Component from '../../app/javascript/components/sherlock_settings_account';
jest.mock(
  '../../app/javascript/components/sherlock_settings_header.js',
  () => 'SherlockSettinsHeader'
);
jest.mock('../../app/javascript/models/product.js', () => 'Product');
jest.mock('../../app/javascript/lib/context', () => 'ProductContext');
jest.mock(
  '../../app/javascript/features/account_settings/containers/account_settings.js',
  () => 'AccountSettings'
);
jest.mock(
  '../../app/javascript/features/score/stores/collections/scores.js',
  () => 'scoresStore'
);

// jest.mock('../../app/javascript/features/segments/routes/helpers.js', () => "Helpers");
// jest.mock('../../app/javascript/components/segments.module.scss', () => "");

// jest.mock('../../app/javascript/components/badge.module.scss', () => "");

describe('Segments', () => {
  const props = {
    scoresStore: 'scoresStore',
    product: {},
  };
  it('renders correctly', () => {
    const component = renderer.create(<Component {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
