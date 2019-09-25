import React from 'react';
import { withRouter } from 'react-router-dom';
import PropTypes from 'prop-types';
import { toJS } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import find from 'lodash/find';
import isNil from 'lodash/isNil';
import extend from 'lodash/extend';

import { injectStores } from 'lib/stores';
import Loading from 'components/loading_dots';
import Index from 'features/activation/components/index';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES } from 'features/filters/constants';

const stores = {
  activationsStore: 'activationsStore',
};

@withRouter
@injectStores(stores)
@observer
export default class IndexContainer extends React.Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    scope: PropTypes.oneOf(SCOPES).isRequired,
    activationsStore: MobxTypes.observableObject.isRequired,
  };

  constructor (props) {
    super(props);

    this.state = {
      loading: true,
      isCreate: false,
      scopeName: '',
      activationId: null,
    };
  };

  componentDidMount() {
    const {
      scope,
      registerSave,
    } = this.props;

    registerSave(this.persistActivation, scope);
    this.handleScopeChange();
  }

  componentDidUpdate (prevProps) {
    const {
      scope,
    } = this.props;

    if (prevProps.scope !== scope) {
      this.handleScopeChange();
    }
  }

  updateOperands = () => {
    const {
      scopeName,
    } = this.state;

    const {
      activationsStore: {
        activations: {
          setOperands,
        },
      },
    } = this.props;

    const segment = this._segment;
    const filters = (segment && segment.filter.toObject) || {};

    setOperands(filters.operands, scopeName);
  }

  handleScopeChange = () => {
    const {
      scope,
    } = this.props;

    const scopeName = scope === 'group' ? 'account' : scope;

    this.setState({
      scopeName,
    });

    this.loadActivations(scopeName);
  };

  loadActivations = scopeName => {
    const {
      score,
      activationsStore,
    } = this.props;

    activationsStore
      .activations
      .loadActivations(score.id)
      .then(response => {
        const {
          scope,
        } = this.props;

        const segment = {
          scope,
          name: 'Null segment',
        };

        const activation = find(response, activation => {
          return activation.scope === scopeName;
        });

        const isCreate = isNil(activation) || isNil(score.id);

        if (!isCreate && activation) {
          const persistedOperands = activationsStore.activations.scopeOperands(scopeName);
          const operands = isNil(persistedOperands) ? toJS(activation.steps) : persistedOperands;

          segment.filter_definition = {
            operands,
            type: 'and',
          };

          activationsStore.activations.setOperands(operands, scopeName);
        } else {
          const persistedOperands = activationsStore.activations.scopeOperands(scopeName);

          segment.filter_definition = {
            operands: persistedOperands,
            type: 'and',
          };
        }

        this._segment = new Segment(null, extend({}, DEFAULT_SEGMENT, segment));
        
        this.setState({
          isCreate,
          loading: false,
          activationId: activation ? activation.id : null,
        });
      });
  };

  persistActivation = () => {
    const {
      scopeName,
      isCreate,
      activationId,
    } = this.state;

    const {
      score: {
        id: scoreId,
      },
      activationsStore: {
        activations,
      },
    } = this.props;

    const segment = this._segment;
    const filters = segment.filter.toObject;

    if (filters.operands.length === 0) {
      return this.handleDelete();
    }

    const body = {
      steps: filters.operands,
    };

    if (isCreate) {
      body.scope = scopeName;
    }

    return isCreate
      ? activations.create(body, { scoreId })
      : activations.update(activationId, body, { scoreId });
  };

  deleteActivation = () => {
    const {
      activationId,
    } = this.state;

    const {
      activationsStore: {
        activations,
      },
    } = this.props;

    return activationId
      ? activations.delete(activationId)
      : new Promise(resolve => resolve());
  };

  handlePersist = () => {
    const {
      scopeName,
    } = this.state;

    const {
      history,
    } = this.props;

    this.setState({ loading: true });

    return this.persistActivation()
      .then(() => this.loadActivations(scopeName))
      .then(() => this.setState({ loading: false }))
      .then(() => history.goBack());
  };

  handleDelete = () => {
    this.setState({ loading: true });

    return this.deleteActivation()
      .then(() => window.location.reload());
  };

  render() {
    const {
      loading,
      isCreate,
    } = this.state;

    const {
      scope,
    } = this.props;

    const segment = this._segment || null;

    if (loading) {
      return (
        <div style={{ marginTop: '30px' }}>
          <Loading small />
        </div>
      );
    }

    return (
      <Index
        scope={scope}
        segment={segment}
        isCreate={isCreate}
        onSave={this.handlePersist}
        onDelete={this.handleDelete}
        onUpdate={this.updateOperands}
      />
    );
  };
}
