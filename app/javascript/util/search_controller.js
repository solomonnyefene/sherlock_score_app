import _ from 'underscore';
import { Events } from 'backbone';
import { escape } from 'util/regexp';
import { createClass } from 'util/classify';

const SearchController = createClass({
  constructor (items, options) {
    this.setItems(items || []);
    this._searchText = '';
    this._options = _.defaults(options || {}, {
      textField: 'name'
    });
  },

  setItems (items = []) {
    this._items = items.slice();
    this.setSearch(this._searchText);
  },

  setSearch (search) {
    var items = this._items;

    if (search) {
      if (this._previousItems && this._searchIsContinuous(search)) {
        items = this._previousItems;
      }

      this._arrangedItems = this._filterAndSortItems(search, items);
    } else {
      this._arrangedItems = this._items;
    }

    this._searchText = search;
    this.trigger('change', this._arrangedItems);
  },

  getArrangedItems () {
    return this._arrangedItems.slice();
  },

  _searchIsContinuous (search) {
    return search.length > 0 && search.indexOf(this._searchText) === 0;
  },

  _filterAndSortItems (search, items) {
    var regex = '^(.*?)' + search.split('').map(escape).join('(.*?)'),
        searchPrefix = this._options.searchPrefix,
        textField = this._options.textField,
        fuzzyMatcher = new RegExp(regex, 'i'),
        valueForItem = function (item) {
          var text;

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
        },
        matches = [];

    _.each(items, function (item) {
      var match,
          itemValue = valueForItem(item);

      match = fuzzyMatcher.exec(itemValue);

      if (match) {
        matches.push([item, match]);
      }
    });

    return _.chain(matches)
            .sortBy(function (pair) {
              var match = pair[1];
              return _.chain(match).rest(2).reduce((memo, string) => memo + string.length, 0).value() + match[1].length / 10;
            })
            .pluck(0)
            .value();
  }
});

_.extend(SearchController.prototype, Events);

export default SearchController;
