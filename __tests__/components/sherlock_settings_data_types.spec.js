import React from 'react';
import Component from '../../app/javascript/components/sherlock_settings_data_types';
import renderer from 'react-test-renderer';
import {  } from '../../app/javascript/lib/context';

jest.mock( '../../app/javascript/components/button_with_icon.js',() => 'ButtonWithIcon');
jest.mock('../../app/javascript/collections//base_collection.js', () => 'BaseCollection');
jest.mock('../../app/javascript/components/sherlock_settings_data_types', () => 'SherlockSettingsDataTypes');

jest.mock('../../app/javascript/components/tabbed_view.module.scss', () => "");

describe('SherlockSettingsDataTypes', () => {
  const defaultProps = {
   product:{},
   scoresStore:""
  };

  it('renders correctly', () => {
    const component = renderer
      .create(
          <Component {...defaultProps} />
      )
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});
