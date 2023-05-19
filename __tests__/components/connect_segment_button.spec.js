import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectSegmentButton from '../../app/javascript/components/connect_segment_button';
jest.mock('material-icons-react', () => "MaterialIcon");

jest.mock('../../app/assets/images/segment_thumbnail.png',  () => '');
jest.mock('../../app/assets/images/sherlock_thumbnail.png',  () => '');
jest.mock('../../app/javascript/components/connect_segment_loading.module.scss',  () => '')
jest.mock('../../app/javascript/components/loading_dots.module.scss',  () => '')


describe('ConnectSegmentButton', () => {

  it('renders correctly', () => {
    const component = render(
      <ConnectSegmentButton  apiKey=""  />
    );
    expect(component).toMatchSnapshot();
  });

});

