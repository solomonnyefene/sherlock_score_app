import React from 'react';
import renderer from 'react-test-renderer';

// This test is for all components in the components/external_resource directory.

import Container from '../../../app/javascript/components/external_resource/containers/index';
import ExternalResource from '../../../app/javascript/components/external_resource/components/external_resource';
import ExternalResourceList from '../../../app/javascript/components/external_resource/components/external_resource_list';
jest.mock('../../../app//javascript/components/external_resource/components/external_resource.module.scss', () => '')
jest.mock('../../../app//javascript/components/external_resource/containers/index.module.scss', () => '')

describe('Container', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Container   />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('ExternalResource', () => {
    const props = {
        post:{link:'', id:1, title:'', label:''}
    }
  it('renders correctly', () => {
    const component = renderer.create(<ExternalResource  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('ExternalResourceList', () => {
    const props = {
        posts:[{link:'', id:1, title:''}]
    }
  it('renders correctly', () => {
    const component = renderer.create(<ExternalResourceList  {...props} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});


