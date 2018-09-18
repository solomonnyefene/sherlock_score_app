import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { withRouter } from 'react-router-dom';
import { injectStores } from 'lib/stores';
import { noop } from 'lodash';
import getEvents from 'components/decorators/get_events';
import getTraits from 'components/decorators/get_traits';
import Loading from 'components/loading';
import Edit from 'features/segments/components/shared/edit';
import { segmentPath } from 'features/segments/routes/helpers';
import Segment from 'features/segments/stores/models/segment';
import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

const generateDefaultSegment = scoreId => {
  const attrs = DEFAULT_SEGMENT;

  if (!attrs.filter_definition.operands.length) {
    attrs.filter_definition.operands.push({
      type: 'score',
      score_id: scoreId,
      negate: false,
      comparison_mode: 'greater_than',
      comparison_string: '75',
    });
  }

  return attrs;
};

@withRouter
@injectStores(stores)
@getEvents({})
@getTraits({})
@observer
class NewContainer extends Component {
  static propTypes = {
    history: PropTypes.object.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    account: PropTypes.shape({
      custom_segments_allowed: PropTypes.number.isRequired,
    }).isRequired,
  };

  state = {
    loading: false,
    error: null,
  };

  constructor (props) {
    super(props);

    analytics.track('Segment creation page');
    const attrs = generateDefaultSegment(props.scoresStore.currentScore.id);
    this._segment = new Segment(null, attrs);
  }

  componentDidMount () {
    const { segmentsStore } = this.props;

    this._load(() => segmentsStore.segments.loadSegments());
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
    return <Loading />;
  }

  _renderError () {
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
    const { segmentsStore, history } = this.props;
    const segment = this._segment;

    if (segment.isValid) {
      this._load(() => (
        segmentsStore.segments.createSegment({
          name: segment.name,
          filter_definition: segment.filter_definition,
          scope: segment.scope,
        })
      ), ({ id }) => history.push(segmentPath({ id })));
    }
  };

  _renderNew () {
    const { segmentsStore } = this.props;
    const { account: { custom_segments_allowed } } = this.context;
    const atLimit = segmentsStore.segments.custom.length >= custom_segments_allowed;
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
        segment={segment}
      />
    );
  }

  render () {
    const { loading, error } = this.state;

    if (loading) return this._renderLoading();
    if (error) return this._renderError();

    return this._renderNew();
  }
}

export default NewContainer;
