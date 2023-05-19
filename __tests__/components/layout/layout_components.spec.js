import React from 'react';
import renderer from 'react-test-renderer';

// This test is for all components in the components/layout directory.


// For Emtpy component
import EmptyHeader from '../../../app/javascript/components/layout/empty_header';
jest.mock('../../../app/assets/images/sherlock.png', () => {});

//For Heading & Subheading  component
import Heading from '../../../app/javascript/components/layout/heading';
import Subheading from '../../../app/javascript/components/layout/subheading';
jest.mock('../../../app/javascript/components/layout/subheading.module.scss', () => '')


//For Footer component
import Footer from '../../../app/javascript/components/layout/footer';
jest.mock('../../../app/javascript/components/layout/footer.module.scss', () => '')


describe('EmtpyHeader', () => {
  it('renders correctly', () => {
    const component = renderer.create(<EmptyHeader  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});


describe('Heading', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Heading  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Subheading', () => {
  it('renders correctly', () => {
    const component = renderer.create(<Subheading  />).toJSON();
    expect(component).toMatchSnapshot();
  });
});

describe('Footer', () => {
    it('renders correctly', () => {
      const component = renderer.create(<Footer  />).toJSON();
      expect(component).toMatchSnapshot();
    });
  });
