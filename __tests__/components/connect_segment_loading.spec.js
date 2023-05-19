import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom';
import ConnectSegmentLoading from '../../app/javascript/components/connect_segment_loading';
jest.mock('material-icons-react', () => "MaterialIcon");
jest.mock('../../app/javascript/features/activation/components/shared/activation_filter.module.scss',  () => '')
jest.mock('../../app/assets/images/x.svg', () => "x");

jest.mock('../../app/assets/images/segment_thumbnail.png',  () => '');
jest.mock('../../app/assets/images/sherlock_thumbnail.png',  () => '');
jest.mock('../../app/javascript/components/connect_segment_loading.module.scss',  () => '')
jest.mock('../../app/javascript/components/loading_dots.module.scss',  () => '')


describe('ConnectSegmentLoading', () => {

  it('renders correctly', () => {
    const component = render(
      <ConnectSegmentLoading    />
    );
    expect(component).toMatchSnapshot();
  });

});

