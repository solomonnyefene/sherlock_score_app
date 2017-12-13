import React, { Component } from 'react'
import PropTypes from 'prop-types'
import Scores from 'collections/scores'

const promiseSerial = funcs =>
  funcs.reduce((promise, func) =>
    promise.then(result => func().then(Array.prototype.concat.bind(result))),
    Promise.resolve([]))

const preloaders = {
  getEvents(product) {
    const events = product.getEvents();
    return events.load({
      headers: {
        'Authorization': product.getQueryAuth()
      }
    })
  },
  getScores(product) {
    const scores = new Scores(null, { product });
    return scores.fetch();
  }
}

const resolvePreloader = (preloader, ...args) => {
  if (Array.isArray(preloader)) {
    const promises = preloader.map(preloader => {
      const func = preloaders[preloader]
      if (!func) {
        console.warn(`Trying to load a preloader that doesn't exist: ${ preloader }`)
        return () => Promise.resolve()
      }

      return func(...args)
    })

    return promiseSerial(promises)
  } else {
    const func = preloaders[preloader]
    if (!func) {
      console.warn(`Trying to load a preloader that doesn't exist: ${ preloader }`)
      return () => Promise.resolve()
    }

    return func(...args)
  }
}

/**
 * Loads:
 *  - A Component (webpack chunks lazy loaded components)
 *  - Service Dependencies
 * Calls:
 *  - Preloaders
 */
export default class RouteHelper extends Component {
  static PropTypes = {
    component: PropTypes.element,
    componentPath: PropTypes.string,
    dependencies: PropTypes.arrayOf(PropTypes.string),
    preloaders: PropTypes.arrayOf(PropTypes.string)
  }

  constructor(props) {
    super(props)

    this.state = {
      Component: null,
    }
  }

  componentWillMount() {
    // Load dependencies
    // Call preloaders
    const { product } = this.props
    const preloaders = this.props.preloaders.map(p => resolvePreloader(p, product))
    const resolvedPreloaders = Promise.all(preloaders)
    resolvedPreloaders.then(results => {
      console.log('THINGS ARE LOADED')
      console.log(results)
    })
  }

  render() {
    const { Component } = this.state
    const { component } = this.props

    if (component || Component) {
      return <component {...this.props} />
    }

    return null
  }
}
