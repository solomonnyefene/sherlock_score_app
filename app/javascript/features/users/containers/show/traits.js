import React from 'react';
import uuid from 'uuid/v4';
import moment from 'moment';
import findIndex from 'lodash/findIndex';
import cloneDeep from 'lodash/cloneDeep';
import filter from 'lodash/filter';
import startsWith from 'lodash/startsWith';
import isNil from 'lodash/isNil';

import NoTenure from 'components/no_tenure';
import TraitList from 'components/trait_list';
import styles from 'components/trait_list.scss';


export default ({ traits, firstSeen, lastSeen, account }) => {
  let mappedTraits = [
    { id: uuid(), value: '-', visible: true, name: 'Account'      },
    { id: uuid(), value: '-', visible: true, name: 'Last active'  },
    { id: uuid(), value: '-', visible: true, name: 'Tenure', className: styles.overflow }
  ];

  if(traits) {
    mappedTraits[0].value = account ? (account.name || account.id || '-') : '-';
    mappedTraits[1].value = lastSeen ? `${lastSeen + 1} days ago` : 'Yesterday';
    mappedTraits[2].value = isNil(firstSeen)
      ? <NoTenure />
      : `${moment.unix(parseInt(firstSeen) / 1000).fromNow(true)}`;
    
    const accountTraits = cloneDeep(traits);
    const mrrIndex = findIndex(
      accountTraits,
      trait => (trait.name || '').toLowerCase().indexOf('mrr') !== -1
    );
    
    if (mrrIndex !== -1) {
      mappedTraits.push({
        ...accountTraits[mrrIndex],
        visible: true
      });
      accountTraits.splice(mrrIndex, 1);
    }

    const filteredAccountTraits = filter(
      accountTraits, trait => {
        return !startsWith(trait.name, 'sherlock_score')
          && trait.name.toLowerCase().indexOf('email') === -1;
      }
    );
    mappedTraits = mappedTraits.concat(filteredAccountTraits);
  }

  return <TraitList traits={mappedTraits} />;
};
