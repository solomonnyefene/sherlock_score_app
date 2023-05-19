import React from 'react';
import Component from '../../app/javascript/components/sherlock_settings_group_data_types';
import renderer from 'react-test-renderer';
import {  } from '../../app/javascript/lib/context';

jest.mock( '../../app/javascript/components/button_with_icon.js',() => 'ButtonWithIcon');
jest.mock('../../app/javascript/collections//base_collection.js', () => 'BaseCollection');
jest.mock('../../app/javascript/components/sherlock_settings_data_types', () => 'TraitsSettings');
jest.mock('../../app/javascript/features/account_settings/containers/traits_settings.js', () => 'SherlockSettingsDataTypes');
jest.mock('../../app/javascript/features/account_settings/containers/account_settings.js', () => 'AccountSettings');
jest.mock('../../app/javascript/collections//base_collection.js', () => 'BaseCollection');
jest.mock('../../app/javascript/models/base_model.js', () => 'BaseModel');
jest.mock('../../app/javascript/models/product', () => 'product');
jest.mock('../../app/javascript/components/badges.js', () => 'Badges');
jest.mock('../../app/javascript/components/page_title.js', () => 'PageTitle');
jest.mock('../../app/javascript/components/page_header.js', () => 'PageHeader');
jest.mock('../../app/javascript/components/sherlock_settings_header.js', () => 'SherlockSettingsHeader');
jest.mock('../../app/javascript/components/sherlock_settings_group_data_types.js', () => 'SherlockSettingsGroupDataTypes');

jest.mock('../../app/javascript/components/tabbed_view.module.scss', () => "");

describe('SherlockSettingsGroupDataTypes', () => {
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
