import React from 'react';
import { withRouter } from 'react-router-dom';
import PropTypes from 'prop-types';
import { toJS, observable } from 'mobx';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import find from 'lodash/find';
import extend from 'lodash/extend';

import { injectStores } from 'lib/stores';
import Loading from 'components/loading_dots';
import Filter from 'features/filters/stores/models/filter';
import Index from 'features/activation/components/index';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { SCOPES } from 'features/filters/constants';

const stores = {
  activationsStore: 'activationsStore',
};

@withRouter
@observer
@injectStores(stores)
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
      activationId: null,
    };

    this.loadActivations();
  }

  parseFilter = filter => {
    return observable(Filter.parse(toJS(filter)))
  };

  loadActivations = () => {
    const {
      scope,
      activationsStore,
    } = this.props;

    const responseScope = scope === 'user' ? scope : 'account';

    return activationsStore
      .activations
      .loadActivations()
      .then(response => {
        const {
          scope,
        } = this.props;

        const isCreate = response.length === 0;

        let segment = {
          scope,
          name: 'Null segment',
        };

        const activation = find(response, activation => {
          return activation.scope === responseScope;
        });

        if (!isCreate && activation) {
          const operands = toJS(activation.steps);

          segment.filter_definition = {
            operands,
            type: 'and',
          };
        }

        this._segment = new Segment(null, extend(DEFAULT_SEGMENT, segment));

        this.setState({
          isCreate,
          loading: false,
          activationId: activation ? activation.id : null,
        });
      });
  }

  persistActivation = () => {
    const {
      isCreate,
      activationId,
    } = this.state;

    const {
      scope,
      activationsStore: {
        activations,
      },
    } = this.props;

    const segment = this._segment;
    const filters = segment.filter.toObject;

    const body = {
      steps: filters.operands,
    };

    if (isCreate) {
      body.scope = scope === 'user' ? scope : 'account';
    }

    return isCreate
      ? activations.create(body)
      : activations.update(activationId, body);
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

    return activations.delete(activationId);
  };

  handlePersist = () => {
    this.setState({ loading: true });

    return this.persistActivation()
      .then(() => this.setState({ loading: false }))
      .then(() => this.loadActivations());
  };

  handleDelete = () => {
    this.setState({ loading: true });

    return this.deleteActivation()
      .then(() => window.location.reload());
  };

  handleCancel = () => this.props.history.goBack();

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
        onCancel={this.handleCancel}
        onDelete={this.handleDelete}
      />
    );
  };
}
