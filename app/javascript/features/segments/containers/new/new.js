import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import get from 'lodash/get';
import noop from 'lodash/noop';
import isFunction from 'lodash/isFunction';
import Loading from 'components/loading';
import Edit from 'features/segments/components/shared/edit';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import { track } from 'util/track';

import styles from 'features/segments/components/shared/edit.module.scss';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
  eventsStore: 'eventsStore',
  traitsStore: 'traitsStore'
};

@withRouter
@injectStores(stores)
@observer
class NewContainer extends Component {
  static propTypes = {
    scope: PropTypes.string.isRequired,
    history: PropTypes.object.isRequired,
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    eventsStore: MobxTypes.observableObject.isRequired,
    traitsStore: MobxTypes.observableObject.isRequired
  };

  static contextTypes = {
    account: PropTypes.shape({
      custom_segments_allowed: PropTypes.number.isRequired
    }).isRequired
  };

  state = {
    loading: false,
    error: null
  };

  constructor(props) {
    super(props);

    analytics.track('Segment creation page');
    this._segment = new Segment(null, DEFAULT_SEGMENT);

    const scope = get(props, 'scope', 'user');
    this._segment.set({ scope });

    this._segment.set({ name: `New ${scope} segment` });
  }

  componentDidMount() {
    const { segmentsStore, eventsStore, traitsStore } = this.props;

    this._load(() =>
      eventsStore.events
        .loadEvents()
        .then(() =>
          traitsStore.traits
            .loadTraits()
            .then(() => segmentsStore.segments.loadSegments())
        )
    );
  }

  _load(fn, onSuccess = noop) {
    this.setState({ loading: true, error: null }, () => {
      fn()
        .then(response => {
          this.setState({ loading: false, error: null }, () =>
            onSuccess(response)
          );
        })
        .catch(message => {
          this.setState({ loading: false, error: message });
        });
    });
  }

  _renderLoading() {
    return (
      <div className={styles.loadingContainer}>
        <Loading />
      </div>
    );
  }

  _renderError() {
    const { error } = this.state;

    return <p>{error}</p>;
  }

  _onChangeName = name => {
    this._segment.set({ name });
  };

  _onChangeScope = scope => {
    this._segment.set({ scope });
  };

  _onSave = () => {
    const segment = this._segment;
    const { onSave, segmentsStore } = this.props;

    if (segment.isValid) {
      this._load(
        () =>
          segmentsStore.segments.createSegment({
            name: segment.name,
            filter_definition: segment.filter.toObject,
            scope: segment.scope
          }),
        ({ id }) => {
          track('Segment created');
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
        }
      );
    }
  };

  _renderNew() {
    const { segmentsStore, onCancel } = this.props;
    const {
      account: { custom_segments_allowed }
    } = this.context;
    const atLimit =
      segmentsStore.segments.custom.length >= custom_segments_allowed;
    const segment = this._segment;

    return (
      <Edit
        name={segment.name}
        scope={segment.scope}
        atLimit={atLimit}
        isValid={segment.isValid}
        error={segment.errorMessage}
        onChangeName={this._onChangeName}
        onChangeScope={this._onChangeScope}
        onSave={this._onSave}
        onCancel={onCancel}
        segment={segment}
      />
    );
  }

  render() {
    const { loading, error } = this.state;

    if (loading) return this._renderLoading();
    if (error) return this._renderError();

    return this._renderNew();
  }
}

export default NewContainer;
