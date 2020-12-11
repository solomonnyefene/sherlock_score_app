import React, { Component } from 'react';

const PROVIDER_COMPONENTS = {
  appcues: () => import('./appcues').then(module => module.default),
  segment: () => import('./segment').then(module => module.default),
  copper: () => import('./copper').then(module => module.default)
};

class Connect extends Component {
  constructor(props) {
    super(props);

    this.state = {
      provider: null,
      ProviderComponent: null
    };
  }

  componentWillMount() {
    const { history, match } = this.props;
    const {
      params: { provider }
    } = match;
    const componentLoader = PROVIDER_COMPONENTS[provider];

    // Redirect if this provider has no connect component.
    if (!componentLoader) {
      return history.replace({ pathname: '/destinations' });
    }

    // Load the component and update the state.
    componentLoader()
      .then(ProviderComponent => this.setState({ provider, ProviderComponent }))
      .catch(err => alert(err));
  }

  render() {
    const { provider, ProviderComponent } = this.state;

    if (ProviderComponent) {
      return <ProviderComponent {...this.props} provider={provider} />;
    }

    return null;
  }
}

export default Connect;
