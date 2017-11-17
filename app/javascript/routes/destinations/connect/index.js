import React, { Component } from 'react'
import styles from './index.scss'
import providers from 'modules/connections/providers'
import { Link } from 'react-router-dom'
import Heading from 'components/layout/heading'
import Button from 'components/button'
import MaterialIcon from 'material-icons-react'

const PROVIDER_COMPONENTS = {
  segment: () => System.import('./segment').then(module => module.default)
}

class Connect extends Component {
  constructor(props) {
    super(props)

    this.state = {
      provider: null,
      ProviderComponent: null
    }
  }
  componentWillMount() {
    const { history, match } = this.props
    const { params: { provider } } = match
    const componentLoader = PROVIDER_COMPONENTS[provider]

    // Redirect if this provider has no connect component.
    if (!componentLoader) {
      return history.replace({ pathname: '/destinations' })
    }

    // Load the component and update the state.
    componentLoader()
      .then(ProviderComponent => this.setState({ provider, ProviderComponent }))
      .catch(err => alert(err))
  }
  render() {
    const { provider, ProviderComponent } = this.state

    if (ProviderComponent) {
      return <ProviderComponent provider={provider} />
    }

    return null
  }
}

export default Connect
