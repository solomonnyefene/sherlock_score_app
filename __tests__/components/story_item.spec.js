import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {StoryItem} from '../../app/javascript/components/story_item';

describe('Story item', () => {
  it('renders correctly', () => {
    const component = renderer.create(<StoryItem  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
