import React from 'react';
import { pluck } from 'underscore';
import { Model } from 'backbone';

/**
 * Higher order function that wraps a given component and passes the array of
 * Backbone.Model attributes as props to the component. It listens to the
 * 'change' event and updates the component's props.
 *
 * @example
 * export BackboneConnections(MyComponent, [
 *   {
 *     propName: 'reportData',
 *     props: ['steps', 'dataRange']
 *   }
 * ]);
 *
 * @param {React.Component} Component - The React component to wrap with bound
 *   props.
 * @param {Object[]} binds - The list of models and props to bind.
 * @param {string} binds[].propName - The name of the prop to find the
 *   Backbone.Model to be listened to.
 * @param {string[]} binds[].props - The list of attributes to bind as props
 *   to the component.
 * @return {React.Component} The Component wrapped with BackboneConnection.
 **/

const BackboneConnections = (binds, Component) => class extends React.Component {
  /**
   * The React component that binds the Backbone.Model to a Component set in
   * the parent higher order function.
   */

  state = this._getStateFromModels();

  _mountListenersOnProps (mountProps) {
    binds.forEach(({ propName, props=[], full=false }) => {
      const model = mountProps[propName];

      if (!model) {
        return;
      }

      if (full) {
        model.listenTo(model, 'change', this._backboneStateChanged);
        return;
      }

      props.forEach(prop => {
        const attribute = model.get(prop);
        const isModel = attribute instanceof Model;

        // higher_orders are loaded prior to application files so a dynamic import is required
        const { Filter } = require('models/filters').default;
        const isFilter = attribute instanceof Filter;

        if (isModel || isFilter) {
          model.listenTo(attribute, 'change', this._backboneStateChanged);
        } else {
          model.listenTo(model, `change:${prop}`, this._backboneStateChanged);
        }
      });
    });
  }

  _unmountListenersOnProps (unmountProps) {
    binds.forEach(({ propName, props=[], full=false }) => {
      const model = unmountProps[propName];

      if (!model) {
        return;
      }

      if (full) {
        model.stopListening(model, 'change', this._backboneStateChanged);
        return;
      }

      props.forEach(prop => {
        const attribute = model.get(prop);
        const isModel = attribute instanceof Model;

        // higher_orders are loaded prior to application files so a dynamic import is required
        const { Filter } = require('models/filters').default;
        const isFilter = attribute instanceof Filter;

        if (isModel || isFilter) {
          model.stopListening(attribute, 'change', this._backboneStateChanged);
        } else {
          model.stopListening(model, `change:${prop}`, this._backboneStateChanged);
        }
      });
    });
  }

  componentWillReceiveProps (nextProps) {
    const needsUpdate = pluck(binds, 'propName')
      .filter(propName => this.props[propName] !== nextProps[propName])
      .length > 0;

    if (needsUpdate) {
      this._unmountListenersOnProps(this.props);
      this._mountListenersOnProps(nextProps);
    }
  }

  componentWillMount () {
    this._mountListenersOnProps(this.props);
  }

  componentWillUnmount () {
    this._unmountListenersOnProps(this.props);
  }

  _getStateFromModels () {
    return binds.reduce((state, { propName, props }) => {
      const model = this.props[propName];

      if (model) {
        state[`${propName}Values`] = model.pick(...props);
      }

      return state;
    }, {});
  }

  _backboneStateChanged = () => {
    this.setState(this._getStateFromModels());
  };

  render () {
    return <Component ref={n => this._wrapped = n} {...this.props} {...this.state} />;
  }
};

export default BackboneConnections;
