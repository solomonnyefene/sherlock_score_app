import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'

import SherolockSettingsOwnerAutomatic from  '../../app/javascript/components/sherlock_settings_owner_automatic'
jest.mock('../../app/javascript/components/sherlock_settings_owner.module.scss', () => ({}));

test('component renders correctly', () => {
  render(<SherolockSettingsOwnerAutomatic  />);
});

test('renders title correctly', () => {
  render(<SherolockSettingsOwnerAutomatic />);
  const title =  screen.getByTestId('setting-title');
  expect(title).toBeInTheDocument();
})


