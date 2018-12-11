import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import { noop, isFunction } from 'lodash';

import getEvents from 'components/decorators/get_events';
import getTraits from 'components/decorators/get_traits';
import Loading from 'components/loading';
import Edit from 'features/segments/components/shared/edit';
import EmptyState from 'components/empty_state';
import { segmentsPath } from 'features/segments/routes/helpers';
import { track } from 'util/track';

import styles from 'features/segments/components/shared/edit.scss';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore',
};

@withRouter
@injectStores(stores)
@observer
class EditContainer extends Component {
  static propTypes = {
    simplified: PropTypes.bool,
    titleComponent: PropTypes.element,
    history: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired, // required for get{Even,Trai}ts :/
    id: PropTypes.string.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired,
  };

  static defaultProps = {
    simplified: false,
  };

  state = {
    loading: false,
    error: null,
  };

  componentDidMount () {
    const { segmentsStore, eventsStore, traitsStore } = this.props;

    this._load(() => (
      eventsStore.events.loadEvents().then(() => (
        traitsStore.traits.loadTraits().then(() => (
          segmentsStore.segments.loadSegments()
        ))
      ))
    ));
  }

  _load (fn, onSuccess = noop) {
    this.setState({ loading: true, error: null }, () => {
      fn().then(response => {
        this.setState({ loading: false, error: null }, () => onSuccess(response));
      }).catch(message => {
        this.setState({ loading: false, error: message });
      })
    });
  }

  _renderLoading () {
    return (
      <div className={styles.loadingContainer}>
        <Loading />
      </div>
    );
  }

  _renderError () {
    const { error } = this.state;

    return <p>{error}</p>;
  }

  _onChangeName = name => {
    const { segmentsStore, id } = this.props;
    const segment = segmentsStore.segments.get(id);

    segment.set({ name });
  };

  _onChangeScope = scope => {
    const { segmentsStore, id } = this.props;
    const segment = segmentsStore.segments.get(id);

    segment.set({ scope });
  };

  _onSave = () => {
    const {
      id,
      onSave,
      scoresStore,
      segmentsStore,
    } = this.props;

    const segment = segmentsStore.segments.get(id);

    if (segment.isValid) {
      this._load(() => (
        segment.update({
          name: segment.name,
          filter_definition: segment.filter.toObject,
          scope: segment.scope,
        }, { scoreId: scoresStore.currentScoreId })
      ), ({ id }) => {
        track('Segment saved');
        this.setState({ loading: true });

        const checkSegmentCreation = () => {
          segmentsStore.segments.loadSegments().then(() => {
            const segment = segmentsStore.segments.get(id);
            if (segment && !segment.isUpdating) {
              this.setState({ loading: false });

              if (isFunction(onSave)) {
                onSave(id, segment);
              }
            } else {
              setTimeout(checkSegmentCreation, 1000);
            }
          });
        };

        checkSegmentCreation();
      });
    }
  };

  _onCancel = () => {
    const { segmentsStore, history, id } = this.props;
    const segment = segmentsStore.segments.get(id);
    const scope = segment.scope;

    this._load(() => segmentsStore.segments.loadSegments(), () => (
      history.push(segmentsPath({ scope }))
    ));
  };

  _renderEdit () {
    const {
      id,
      simplified,
      segmentsStore,
      titleComponent,
    } = this.props;

    const segment = segmentsStore.segments.get(id);

    if (!segment) {
      return (
        <EmptyState
          headline="Segment not found"
          description="We couldn't find a segment with the ID you've provided"
        />
      );
    }

    return (
      <Edit
        name={segment.name}
        scope={segment.scope}
        isValid={segment.isValid}
        error={segment.errorMessage}
        onChangeName={this._onChangeName}
        onChangeScope={this._onChangeScope}
        onSave={this._onSave}
        onCancel={this._onCancel}
        segment={segment}
        simplified={simplified}
        titleComponent={titleComponent}
        editable={!segment.default}
      />
    );
  }

  render () {
    const { loading, error } = this.state;

    if (loading) return this._renderLoading();
    if (error) return this._renderError();

    return this._renderEdit();
  }
}

export default EditContainer;
