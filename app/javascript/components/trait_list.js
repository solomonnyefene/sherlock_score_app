import React from 'react';
import classNames from 'classnames';
import some from 'lodash/some';

import styles from './trait_list.scss';

export default class TraitList extends React.Component {
  state = {
    showMore: false
  };

  toggleShowMore() {
    this.setState({ showMore: !this.state.showMore });
  }

  render() {
    const { traits, className } = this.props;
    const { showMore } = this.state;
    let showMoreText;

    if (some(traits, trait => !trait.visible)) {
      showMoreText = this.state.showMore ? 'Show less traits' : 'Show more traits';
    }

    const visibleTraits = showMore ? traits : traits.filter(trait => trait.visible);

    return (
      <div className={classNames(styles.traits, className)}>
        {visibleTraits.map(trait => (
          <div className={styles.trait} key={trait.label}>
            <div>{trait.label}</div>
            <div>{trait.value}</div>
          </div>
        ))}
        { showMoreText && (
          <div className={styles.showMore} onClick={() => this.toggleShowMore()}>
            {showMoreText}
          </div>
        )}
      </div>
    )
  }
}
