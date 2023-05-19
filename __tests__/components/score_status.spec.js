import React from 'react';
import renderer from 'react-test-renderer';
import { render, fireEvent } from '@testing-library/react'; 
import ScoreStatus from '../../app/javascript/components/score_status';
// import { observer, PropTypes as MobxTypes } from 'mobx-react';
import PropTypes from 'prop-types';
import { isObservableObject, observe } from 'mobx';

jest.mock('../../app/javascript/api', () => ({ get: () => {} }));
jest.mock('../../app/javascript/components/loading_dots', () => 'Loading');
jest.mock('../../app/javascript/lib/stores/collection.js', () => 'collection');

jest.mock(
  '../../app/javascript/features/traits/stores/traits',
  () => 'traitsStore'
);
jest.mock('react-select', () => 'Select');
jest.mock('mobx-react', () => ({ PropTypes: () => ' MobxTypes ' }));




jest.mock('../../app/javascript/components/core/icon.module.scss', () => "");
jest.mock('../../app/javascript/components/core/notice.js', () => "Noce");
jest.mock('../../app/javascript/components/score_status', () => "ScoreStatus");


const defaultProps = {
    scoresStore: ()=> {}
};

describe('ScorePermissions', () => {
  it('renders correctly', () => {
    const component = renderer
      .create(<ScoreStatus {...defaultProps} />)
      .toJSON();
    expect(component).toMatchSnapshot();
  });
});

// describe('ScorePermissions', () => {
//   it('renders correctly', () => {
//     const component = renderer
//       .create(<ScorePermissions {...defaultProps} />)
//       .toJSON();
//     expect(component).toMatchSnapshot();
//   });
// });


