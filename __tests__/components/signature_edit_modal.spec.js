import React from 'react';
import renderer from 'react-test-renderer';
import {render,screen, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import {SignatureEditModal} from '../../app/javascript/components/signature_edit_modal';
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => "");
jest.mock('../../app/javascript/components/button_with_icon.module.scss', () => "");
jest.mock('../../app/javascript/components/text_editor.js', () => "TextEditor");
jest.mock('react-modal', () => "Modal");

describe('Signature edit modal', () => {
  it('renders correctly', () => {
    const component = renderer.create(<SignatureEditModal  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
