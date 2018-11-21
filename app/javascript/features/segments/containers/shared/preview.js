import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { debounce } from 'underscore';
import { get } from 'util/request_helpers';
import Preview from 'features/segments/components/shared/preview';
import EmptyPreview from 'features/segments/components/shared/empty_preview';

const DEBOUNCE = 500;

const stores = {
  score: 'scoresStore.currentScore',
};

@injectStores(stores)
@observer
class PreviewContainer extends Component {
  static propTypes = {
    segment: MobxTypes.observableObject.isRequired,
    filter: MobxTypes.observableObject.isRequired,
    score: MobxTypes.observableObject.isRequired,
  };

  state = {
    preview: [],
    loading: false,
  };

  constructor () {
    super()

    this._debouncedFetch = debounce(() => this._fetch(), DEBOUNCE);
  }

  componentDidMount () {
    this._debouncedFetch();
  }

  componentDidUpdate (prevProps) {
    const { filter } = this.props;

    if (JSON.stringify(prevProps.filter.toObject) !== JSON.stringify(filter.toObject)) {
      this._debouncedFetch();
    }
  }

  _fetch () {
    const { score, segment, filter } = this.props;

    if (filter.isValid) {
      const json = { ...filter.toObject, scope: segment.scope };
      const params = window.encodeURIComponent(JSON.stringify(json));
      const url = `/app/scores/${score.id}/previews?segment=${params}`;

      this.setState({ loading: true })
      get(url, ({ preview }) => this.setState({ preview, loading: false, }));
    }
  }

  render () {
    const { score, filter, segment } = this.props;
    const { preview = [], loading = false } = this.state;

    if (!preview.length) {
      return <EmptyPreview />;
    }

    if (!filter.isValid) {
      return null;
    }

    return (
      <Preview
        results={preview}
        loading={loading}
        scope={segment.scope}
      />
    );
  }
}

export default PreviewContainer;
