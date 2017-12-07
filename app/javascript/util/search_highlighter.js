import { escape } from 'util/regexp';
import { isFunction, chain } from 'underscore';
import { createClass } from 'util/classify';

const SearchHighlighter = createClass({
  constructor (formatter) {
    this._match = /(.*)/;
    if (!isFunction(formatter)) {
      throw new Error('Must provide a formatter.');
    }
    this._formatter = formatter;
  },

  setSearch (search) {
    const split = search.split('').map(escape);
    const regex = ('^(.*?)(' + split.join(')(.*?)(') + ')(.*)$');

    this._match = new RegExp(regex, 'i');
  },

  highlight (text) {
    var match = text.match(this._match);

    if (!match) {
      return text;
    }

    return chain(match).rest().map(function (match, index) {
      if (index & 1) {
        return this._formatter(match, index);
      } else {
        return match;
      }
    }, this).value();
  }
});

export default SearchHighlighter;
