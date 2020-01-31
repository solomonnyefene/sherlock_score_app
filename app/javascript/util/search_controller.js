import _ from 'underscore';
import { createClass } from 'util/classify';
import { escape } from 'util/regexp';

const SearchController = createClass({
  constructor(items = [], options) {
    this.items = items;
    this._searchText = '';
    this.setSearch(this._searchText);
    this._options = _.defaults(options || {}, {
      textField: 'name'
    });
  },

  setSearch(search) {
    if (!search || search === '') {
      this._arrangedItems = this.items;
      return;
    }

    this._arrangedItems = this._filterAndSortItems(search, this.items);
    this._searchText = search;
  },

  getArrangedItems() {
    return this._arrangedItems;
  },

  _filterAndSortItems(search, items) {
    const regex =
      '^(.*?)' +
      search
        .split('')
        .map(escape)
        .join('(.*?)');
    const searchPrefix = this._options.searchPrefix;
    const textField = this._options.textField;
    const fuzzyMatcher = new RegExp(regex, 'i');
    const valueForItem = function(item) {
      let text;

      if (item && _.isFunction(item.get)) {
        text = item.get(textField);
      }
      if (!text) {
        text = _.result(item, textField);
      }

      if (searchPrefix) {
        text = searchPrefix + ' ' + text;
      }

      return text || '';
    };
    const matches = [];

    _.each(items, function(item) {
      let match;
      const itemValue = valueForItem(item);

      match = fuzzyMatcher.exec(itemValue);

      if (match) {
        matches.push([item, match]);
      }
    });

    return _.chain(matches)
      .sortBy(function(pair) {
        const match = pair[1];
        return (
          _.chain(match)
            .rest(2)
            .reduce((memo, string) => memo + string.length, 0)
            .value() +
          match[1].length / 10
        );
      })
      .pluck(0)
      .value();
  }
});

export default SearchController;
