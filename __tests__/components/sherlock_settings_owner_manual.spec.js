import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom'

import SherolockSettingsOwnerManual from  '../../app/javascript/components/sherlock_settings_owner_manual'
jest.mock('../../app/javascript/components/sherlock_settings_owner.module.scss', () => ({}));

test('component renders correctly', () => {
  render(<SherolockSettingsOwnerManual  />);
});

test('renders title correctly', () => {
    render(<SherolockSettingsOwnerManual />);
    const title =  screen.getByTestId('setting-option');
    expect(title).toBeInTheDocument();
  })
  


