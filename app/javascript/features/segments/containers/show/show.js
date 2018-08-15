import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import Loading from 'components/loading';
import Show from 'features/segments/components/show/show';
import { track } from 'util/track';
import { } from 'features/segments/routes/helpers';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

@withRouter
@injectStores(stores)
@observer
class ShowContainer extends Component {
  static propTypes = {
    id: PropTypes.string.isRequired,
    history: PropTypes.object.isRequired,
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
          track('Account detail viewed', {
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
    return <Loading />;
  }

  _renderError () {
    const { error } = this.state;

    return <p>{error}</p>;
  }

  _onChangeName = () => {

  };

  _onSaveName = () => {

  };

  _renderSegment () {
    const { segmentsStore, id } = this.props;
    const segment = segmentsStore.segments.get(id);

    if (!segment) {
      return <p>Could not find segment with ID {id}</p>;
    }

    return (
      <Show
        id={segment.id}
        name={segment.name}
        scope={segment.scope}
        isDefault={segment.default}
        isValid={segment.isValid}
        onChangeName={this._onChangeName}
        onSaveName={this._onSaveName}
        onCancel={this._onCancel}
        onSaveFilter={this._onSaveFilter}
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
