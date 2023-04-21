import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'

import PlanUpgradeModal from '../../app/javascript/components/plan_upgrade_modal'
jest.mock('../../app/javascript/components/badges.js', () => 'Badges');
jest.mock('../../app/javascript/my_account/views/plans_tab.js', () => 'PlansTab');

jest.mock('../../app/javascript/views/stripe/checkout_form_field.module.scss', () => '');
jest.mock('../../app/javascript/views/stripe/checkout_form.module.scss', () => '');
jest.mock('../../app/javascript/lib/ui_common/score_theme.module.scss', () => {});
jest.mock('../../app/javascript/components/page_header.module.scss', () => {});
jest.mock('../../app/javascript/components/core/tooltip_button.module.scss', () => {});
jest.mock('../../app/javascript/components/truncated_text.module.scss', () => {});
jest.mock('../../app/javascript/components/core/icon.module.scss', () => {});
jest.mock('../../app/javascript/components/page_title.module.scss', () => {});

describe('Plans Upgrade Modal', () => {
  it('renders correctly', () => {
    const component = renderer.create(<PlanUpgradeModal  />).toJSON();
    expect(component).toMatchSnapshot();
  });

});
