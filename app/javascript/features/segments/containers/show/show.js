import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import Loading from 'components/loading';
import EmptyState from 'components/empty_state';
import Show from 'features/segments/components/show/show';
import Updating from 'features/segments/containers/show/updating';
import { track } from 'util/track';

import styles from 'features/segments/components/shared/edit.module.scss';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

const ERROR_TITLE = 'Error updating segment';
const ERROR_SUBTITLE = 'We had some trouble updating this segment';

@injectStores(stores)
@observer
class ShowContainer extends Component {
  static propTypes = {
    id: PropTypes.string.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  componentDidMount () {
    const { segmentsStore, id } = this.props;

    this._load(() => this._loadSegment());
  }

  _loadSegment () {
    const { segmentsStore, id } = this.props;

    return new Promise((resolve, reject) => {
      segmentsStore.segments.loadSegments().then(() => {
        const segment = segmentsStore.segments.get(id);

        if (segment) {
          track('Segment viewed', {
            'Segment name': segment.name,
          });
          resolve();
        } else {
          return reject(`Could not find segment with ID ${id}`);
        }
      })
    });
  }

  _load (fn) {
    this.setState({ loading: true, error: null }, () => {
      fn().then(() => {
        this.setState({ loading: false, error: null });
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

  _renderSegment () {
    const { segmentsStore, id } = this.props;
    const segment = segmentsStore.segments.get(id);

    if (!segment) {
      return <p>Could not find segment with ID {id}</p>;
    }

    if (segment.isUpdating) {
      return <Updating id={id} />;
    }

    if (segment.hasCrashed) {
      return (
        <EmptyState
          headline={ERROR_TITLE}
          description={ERROR_SUBTITLE}
        />
      );
    }

    return (
      <Show
        id={segment.id}
        name={segment.name}
        scope={segment.scope}
        isDefault={segment.default}
      />
    );
  }

  render () {
    const { loading, error } = this.state;

    if (loading) return this._renderLoading();
    if (error) return this._renderError();

    return this._renderSegment();
  }
}

export default ShowContainer;
