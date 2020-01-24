import App from '../../app/javascript/start_up/App';
import React from 'react';
import renderer from 'react-test-renderer';
import { observable } from 'mobx';

jest.mock(
  '../../app/javascript/features/registration/components/connect_segment',
  () => 'ConnectSegment'
);
jest.mock('../../app/javascript/components/layout/footer', () => 'Footer');
jest.mock('../../app/javascript/components/layout/header', () => 'Header');
jest.mock(
  '../../app/javascript/features/score/containers/new',
  () => 'NewScore'
);
jest.mock('../../app/javascript/components/blank', () => 'NoDataYet');
jest.mock('../../app/javascript/views/paywall', () => 'Paywall');
jest.mock(
  '../../app/javascript/features/registration/containers/index',
  () => 'Registration'
);
jest.mock('../../app/javascript/start_up/Router', () => 'Router');
jest.mock(
  '../../app/javascript/features/score/containers/loading_bar',
  () => 'LoadingBar'
);
jest.mock('../../app/javascript/lib/stores', () => ({
  injectStores: () => jest.fn()
}));
jest.mock('react-router-dom', () => ({ withRouter: App => App }));

const defaultProps = {
  currentProductStore: {},
  hasData: true,
  history: {},
  product: { attributes: { integrated_segment: true } },
  scores: [],
  scoresStore: observable({ currentScore: {}, scores: [] }),
  subscription: { status: 'active' },
  user: { features: {} }
};

describe('App', () => {
  describe('when paywalled', () => {
    it('only renders the Paywall component', () => {
      const component = renderer
        .create(
          <App {...{ ...defaultProps, subscription: { paywalled: true } }} />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe('when there is no status prop', () => {
    it('only renders the Registration component', () => {
      const component = renderer
        .create(<App {...{ ...defaultProps, subscription: {} }} />)
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  describe("when the account hasn't received data", () => {
    describe("and hasn't integrated Segment", () => {
      it('only renders the ConnectSegment component', () => {
        const component = renderer
          .create(
            <App
              {...{
                ...defaultProps,
                hasData: undefined,
                product: { attributes: {} }
              }}
            />
          )
          .toJSON();
        expect(component).toMatchSnapshot();
      });
    });

    describe('and has integrated Segment', () => {
      it('only renders the NoDataYet component', () => {
        const component = renderer
          .create(<App {...{ ...defaultProps, hasData: undefined }} />)
          .toJSON();
        expect(component).toMatchSnapshot();
      });
    });
  });

  describe('when there are no scores', () => {
    it('renders the NewScore component', () => {
      const component = renderer
        .create(
          <App
            {...{ ...defaultProps, scoresStore: observable({ scores: [] }) }}
          />
        )
        .toJSON();
      expect(component).toMatchSnapshot();
    });
  });

  it('renders the app', () => {
    const component = renderer.create(<App {...defaultProps} />).toJSON();
    expect(component).toMatchSnapshot();
  });
});
