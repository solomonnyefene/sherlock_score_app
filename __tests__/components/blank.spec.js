import Blank from '../../app/javascript/components/blank';
import React from 'react';
import renderer from 'react-test-renderer';

jest.mock('../../app/javascript/components/external_resource/containers', () => 'ExternalResourceContainer');
jest.mock('../../app/javascript/features/registration/components/shared/responsive_header_logo', () => 'ResponsiveHeaderLogo ');
jest.mock('../../app/javascript/features/registration/components/shared/side_panel_container', () => 'SidePanelContainer');
jest.mock('../../app/javascript/components/title', () => 'Title');
jest.mock('../../app/javascript/components/blank.module.scss', () => {});

const defaultProps = {
    userRole: 'manager'
};

describe('It renders correctly', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Blank {...defaultProps}/>).toJSON();
    expect(component).toMatchSnapshot();
  });
});
