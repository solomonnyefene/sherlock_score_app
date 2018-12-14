import React from 'react';
import uuid from 'uuid/v4';
import findIndex from 'lodash/findIndex';
import cloneDeep from 'lodash/cloneDeep';
import filter from 'lodash/filter';
import startsWith from 'lodash/startsWith';
import isNil from 'lodash/isNil';

import NoTenure from 'components/no_tenure';
import AdoptionRate from 'components/adoption_rate';
import TraitList from 'components/trait_list';
import { Link } from 'react-router-dom';
import { lastActive, tenure, percentage } from 'util/format';
import styles from 'components/trait_list.scss';


export default ({
  traits, firstSeen, lastSeen, account, scoreId, lookback,
  scoringProfileEvents, overallScoredEvents, recentlyScoredEvents
}) => {

  let adoptionRateLabel, adoptionRateSuffix;
  switch(lookback) {
    case 1:
      adoptionRateLabel = 'Adoption - yesterday';
      adoptionRateSuffix = 'yesterday';
      break;
    case 7:
      adoptionRateLabel = 'Adoption - last 7 days';
      adoptionRateSuffix = 'in the last 7 days';
      break;
    case 30:
      adoptionRateLabel = 'Adoption - last 30 days';
      adoptionRateSuffix = 'in the last 30 days';
      break;
  }

  const className = styles.overflow;

  let mappedTraits = [
    { id: uuid(), value: '-', visible: true, name: 'Account'             },
    { id: uuid(), value: '-', visible: true, name: 'Last active'         },
    { id: uuid(), value: '-', visible: true, name: 'Tenure', className   },
    { id: uuid(), value: '-', visible: true, name: adoptionRateLabel     },
    { id: uuid(), value: '-', visible: true, name: 'Adoption - all time' },
  ];

  if(traits) {
    if (account && account.id) {
      mappedTraits[0].value = (
        <Link to={`/scores/${scoreId}/accounts/${account.id}`}>
          {account.name || account.id}
        </Link>
      )
    }

    mappedTraits[1].value = lastActive(lastSeen);
    mappedTraits[2].value = isNil(firstSeen)
      ? <NoTenure />
      : tenure(firstSeen);
    mappedTraits[3].value = (
      <AdoptionRate
        scope="user"
        scoringProfileEvents={scoringProfileEvents}
        scoredEvents={recentlyScoredEvents}
        suffix={adoptionRateSuffix}
      />
    );
    mappedTraits[4].value = (
      <AdoptionRate
        scope="user"
        scoringProfileEvents={scoringProfileEvents}
        scoredEvents={overallScoredEvents}
        suffix="ever"
      />
    );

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
        return !startsWith(trait.name, 'sherlock_')
          && trait.name.toLowerCase().indexOf('email') === -1
          && trait.name !== 'created_at';
      }
    );
    mappedTraits = mappedTraits
      .concat(filteredAccountTraits)
      .filter(trait => trait.value || trait.lastValue);
  }

  return <TraitList traits={mappedTraits} />;
};
