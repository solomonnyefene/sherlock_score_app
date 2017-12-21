import { toArray, extend } from 'underscore';
import Mixins from 'util/react_mixins';

const FilterEditorMixin = {
  _filterPropSetter (name) {
    return this._setFilterProp.bind(this, name);
  },

  _filterOptionSetter (name) {
    return this._setFilterOption.bind(this, name);
  },

  _setFilterProps (props) {
    this.props.filter.set(props);
  },

  _setFilterProp (name, value) {
    var props = {};
    props[name] = value;
    this._setFilterProps(props);
  },

  _setFilterOption (name, option) {
    this._setFilterProp(name, option.key);
  }
};

function filterEditorMixinFactory () {
  const __autoBindProps = toArray(arguments);

  return extend(
    {
      _backboneListeners: {
        filter: {
          __autoBindProps
        }
      }
    },
    FilterEditorMixin,
    Mixins.BackboneListener
  );
}

export default filterEditorMixinFactory;
