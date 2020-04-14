import PropTypes from 'prop-types';
import React from 'react';
import extend from 'lodash/extend';
import isEmpty from 'lodash/isEmpty';
import isNil from 'lodash/isNil';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { toJS } from 'mobx';
import { withRouter } from 'react-router-dom';

import Index from 'features/activation/components/index';
import Loading from 'components/loading_dots';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES } from 'features/filters/constants';
import { injectStores } from 'lib/stores';
import { track } from 'util/track';

const stores = {
  activationsStore: 'activationsStore',
};

export default
@withRouter
@injectStores(stores)
@observer
class IndexContainer extends React.Component {
  static propTypes = {
    activationsStore: MobxTypes.observableObject.isRequired,
    history: PropTypes.object.isRequired,
    scope: PropTypes.oneOf(SCOPES).isRequired,
  };

  constructor(props) {
    super(props);

    this.state = {
      activationId: null,
      isCreate: false,
      loading: true,
      scopeName: '',
    };
  }

  componentDidMount() {
    const { scope, registerSave } = this.props;

    registerSave(this.persistActivation, scope);
    this.handleScopeChange();
  }

  componentDidUpdate(prevProps) {
    const { scope } = this.props;

    if (prevProps.scope !== scope) {
      this.handleScopeChange();
    }
  }

  updateOperands = () => {
    const { scopeName } = this.state;

    const {
      activationsStore: {
        activations: { setOperands },
      },
    } = this.props;

    const segment = this._segment;
    const filters = (segment && segment.filter.toObject) || {};

    setOperands(filters.operands, scopeName);
  };

  handleScopeChange = () => {
    const { scope } = this.props;

    const scopeName = scope === 'group' ? 'account' : scope;

    this.setState({
      scopeName,
    });

    this.loadActivations(scopeName);
  };

  loadActivations = async (scopeName) => {
    const {
      activationsStore,
      scope,
      score: { id },
    } = this.props;

    const segment = {
      scope,
      name: 'Null segment',
    };

    const activation = await fetchActivation({
      activationsStore,
      id,
      scope: scopeName,
    });
    const isCreate = isEmpty(activation) || isNil(id);

    const persistedOperands = activationsStore.activations.scopeOperands(
      scopeName
    );

    if (!isCreate && !isEmpty(activation)) {
      const operands = isNil(persistedOperands)
        ? toJS(activation.steps)
        : persistedOperands;

      segment.filter_definition = {
        operands,
        type: 'and',
      };

      activationsStore.activations.setOperands(operands, scopeName);
    } else {
      segment.filter_definition = {
        operands: persistedOperands,
        type: 'and',
      };
    }

    this._segment = new Segment(null, extend({}, DEFAULT_SEGMENT, segment));

    this.setState({
      activationId: activation ? activation.id : null,
      isCreate,
      loading: false,
    });
  };

  persistActivation = () => {
    const { activationId, isCreate, scopeName } = this.state;

    const {
      activationsStore: { activations },
      score: { id: scoreId },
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

    if (isCreate) {
      return activations.create(body, { scoreId });
    }

    track(`Activation criteria saved - ${scopeName}`);
    return activations.update(activationId, body, { scoreId });
  };

  deleteActivation = () => {
    const { activationId } = this.state;

    const {
      activationsStore: { activations },
    } = this.props;

    return activationId
      ? activations.delete(activationId)
      : new Promise((resolve) => resolve());
  };

  handlePersist = () => {
    const { scopeName } = this.state;

    const { history } = this.props;

    this.setState({ loading: true });

    return this.persistActivation()
      .then(() => this.loadActivations(scopeName))
      .then(() => this.setState({ loading: false }))
      .then(() => history.goBack());
  };

  handleDelete = () => {
    this.setState({ loading: true });

    return this.deleteActivation().then(() => window.location.reload());
  };

  render() {
    const { loading, isCreate } = this.state;
    const { scope } = this.props;

    const segment = this._segment || null;

    if (loading) {
      return (
        <div css={{ marginTop: 30 }}>
          <Loading small />
        </div>
      );
    }

    return (
      <Index
        isCreate={isCreate}
        onDelete={this.handleDelete}
        onSave={this.handlePersist}
        onUpdate={this.updateOperands}
        scope={scope}
        segment={segment}
      />
    );
  }
}

const fetchActivation = async ({ activationsStore, id, scope }) => {
  let activation = {};

  if (id) {
    const existingActivations = await activationsStore.activations.loadActivations(
      id
    );
    activation = existingActivations.find(
      (existing) => existing.scope === scope
    );
  }
  return activation;
};
