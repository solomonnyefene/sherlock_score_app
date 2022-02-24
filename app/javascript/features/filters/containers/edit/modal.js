import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { noop } from 'lodash';
import EditModal from 'features/filters/components/edit/modal';
import EventEditor from 'features/filters/containers/edit/event_editor';
import TraitEditor from 'features/filters/containers/edit/trait_editor';
import ScoreEditor from 'features/filters/containers/edit/score_editor';
import TrendEditor from 'features/filters/containers/edit/trend_editor';
import SignedUpAtEditor from 'features/filters/containers/edit/signed_up_at_editor';
import LastActiveEditor from 'features/filters/containers/edit/last_active_editor';
import GroupTraitEditor from 'features/filters/containers/edit/group_trait_editor';
import CountEditor from 'features/filters/containers/edit/count_editor';
import FrequencyEditor from 'features/filters/containers/edit/frequency_editor';
import ActivationRateEditor from 'features/filters/containers/edit/activation_rate_editor';
import { DEFAULT_SCOPE, SCOPES } from 'features/filters/constants';

const stores = {
  scoresStore: 'scoresStore',
};

const EDITORS = {
  event: EventEditor,
  property: TraitEditor,
  score: ScoreEditor,
  score_trend: TrendEditor,
  signed_up_at: SignedUpAtEditor,
  last_active: LastActiveEditor,
  group_trait: GroupTraitEditor,
  count: CountEditor,
  frequency: FrequencyEditor,
  account_events: EventEditor,
  activation_rate: ActivationRateEditor,
};

@injectStores(stores)
@observer
class EditModalContainer extends Component {
  static propTypes = {
    node: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    scope: PropTypes.oneOf(SCOPES),
    onSave: PropTypes.func,
    onCancel: PropTypes.func,
    changeText: PropTypes.string,
    options: PropTypes.shape({
      listHeader: PropTypes.func,
      listTypes: PropTypes.arrayOf(PropTypes.string),
      filterTypes: PropTypes.arrayOf(PropTypes.string),
      dateRanges: PropTypes.arrayOf(
        PropTypes.shape({
          value: PropTypes.string.isRequired,
          label: PropTypes.string.isRequired,
        })
      ),
    }),
  };

  static defaultProps = {
    onSave: noop,
    onCancel: noop,
    scope: DEFAULT_SCOPE,
    changeText: 'Update',
  };

  render() {
    const { node, onCancel, onSave, options, changeText, scope } = this.props;
    const Editor = EDITORS[node.type];

    return (
      <EditModal
        node={node}
        onCancel={onCancel}
        onSave={onSave}
        isValid={node.isValid}
        options={options}
        changeText={changeText}
        scope={scope}
      >
        <Editor filter={node.filter} scope={scope} />
      </EditModal>
    );
  }
}

export default EditModalContainer;
