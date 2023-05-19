import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import DatePicker from '../../../app/javascript/features/date_picker/components/date_picker';
import LastXDays from '../../../app/javascript/features/date_picker/components/last_x_days';
import RollingDate from '../../../app/javascript/features/date_picker/components/rolling_date';
import StaticDate from '../../../app/javascript/features/date_picker/components/static_date';
import StaticInterval from '../../../app/javascript/features/date_picker/components/static_interval';

jest.mock('../../../app/javascript/features/date_picker/components/date_picker.module.scss', () => "");
jest.mock('../../../app/javascript/features/humanize/components/humanize.module.scss', () => "");



describe('DatePicker', () => {
  const props = {
    options:[{value:'', label:''}],
    disabled:false,
    period:{
      definition:{key:''}
    },
    editor:'last',
    onChange: jest.fn()
  }
 
  it('date_picker', () => {
    const component = renderer.create(
    <DatePicker  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('rolling_date', () => {
    const component = renderer.create(
    <RollingDate  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('static_date', () => {
    const component = renderer.create(
    <StaticDate {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

  it('static_interval', () => {
    const component = renderer.create(
    <StaticInterval{...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
