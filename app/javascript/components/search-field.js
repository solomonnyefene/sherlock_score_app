import React from 'react';
import styles from './search-field.module.scss';
import Fuse from 'fuse.js';
import TextInput from './core/text_input';

export default ({ list, onSearch, placeholder = '', keys = [] }) => {
  const handleSearch = text => {
    const fuse = new Fuse(list, {
      shouldSort: true,
      threshold: 0.6,
      location: 0,
      distance: 100,
      maxPatternLength: 32,
      minMatchCharLength: 1,
      keys
    });

    onSearch(text === '' ? list : fuse.search(text));
  };

  return (
    <TextInput
      data-testid="search-filed"
      className={styles.search}
      placeholder={placeholder}
      onChange={handleSearch}
    />
  );
};
