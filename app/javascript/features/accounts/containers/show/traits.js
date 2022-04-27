import React from 'react';
import { v4 as uuid } from 'uuid';
import has from 'lodash/has';
import find from 'lodash/find';
import isNil from 'lodash/isNil';
import filter from 'lodash/filter';
import findIndex from 'lodash/findIndex';
import cloneDeep from 'lodash/cloneDeep';
import startsWith from 'lodash/startsWith';

import NoTenure from 'components/no_tenure';
import TraitList from 'components/trait_list';
import AdoptionRate from 'components/adoption_rate';
import { lastActive, tenure } from 'util/format';
import styles from 'components/trait_list.module.scss';

export default ({
  totaPeopleCount,
  totalActivePeopleCount,
  firstSeen,
  lastSeen,
  lookback,
  rawScore,
  traits,
  scoringProfileEvents,
  recentlyScoredEvents,
  overallScoredEvents,
}) => {
  let adoptionRateLabel;
  let adoptionRateSuffix;
  let frequencyLabel;
  switch (lookback) {
    case 1:
      frequencyLabel = 'Frequency - yesterday';
      adoptionRateLabel = 'Adoption - yesterday';
      adoptionRateSuffix = 'yesterday';
      break;
    case 7:
      frequencyLabel = 'Frequency - last 7 days';
      adoptionRateLabel = 'Adoption - last 7 days';
      adoptionRateSuffix = 'in the last 7 days';
      break;
    case 30:
      frequencyLabel = 'Frequency - last 30 days';
      adoptionRateLabel = 'Adoption - last 30 days';
      adoptionRateSuffix = 'in the last 30 days';
      break;
  }

  const className = styles.overflow;
  let mappedTraits = [
    { id: uuid(), value: '-', visible: true, name: 'Active users' },
    { id: uuid(), value: '-', visible: true, name: 'Total users' },
    { id: uuid(), value: '-', visible: true, name: 'Last active' },
    { id: uuid(), value: '-', visible: true, name: 'Tenure', className },
    { id: uuid(), value: '-', visible: true, name: adoptionRateLabel },
    { id: uuid(), value: '-', visible: true, name: 'Adoption - all time' },
    { id: uuid(), value: '-', visible: true, name: 'Raw Engagement Score' },
  ];

  if (traits) {
    mappedTraits[0].value = totalActivePeopleCount.toString();
    mappedTraits[1].value = totaPeopleCount.toString();
    mappedTraits[2].value = lastActive(lastSeen);
    mappedTraits[3].value = isNil(firstSeen) ? <NoTenure /> : tenure(firstSeen);
    mappedTraits[6].value = rawScore.toString();
    mappedTraits[4].value = (
      <AdoptionRate
        scope="account"
        scoringProfileEvents={scoringProfileEvents}
        scoredEvents={recentlyScoredEvents}
        suffix={adoptionRateSuffix}
      />
    );
    mappedTraits[5].value = (
      <AdoptionRate
        scope="account"
        scoringProfileEvents={scoringProfileEvents}
        scoredEvents={overallScoredEvents}
        suffix="ever"
      />
    );

    const accountTraits = cloneDeep(traits);

    const frequencyIndex = findIndex(
      accountTraits,
      (trait) => (trait.name || '').toLowerCase().indexOf('frequency') !== -1
    );

    if (frequencyIndex !== -1) {
      mappedTraits.push({
        ...accountTraits[frequencyIndex],
        name: frequencyLabel,
        visible: true,
      });
      accountTraits.splice(frequencyIndex, 1);
    }

    const mrrIndex = findIndex(
      accountTraits,
      (trait) => (trait.name || '').toLowerCase().indexOf('mrr') !== -1
    );

    if (mrrIndex !== -1) {
      mappedTraits.push({
        ...accountTraits[mrrIndex],
        visible: true,
      });
      accountTraits.splice(mrrIndex, 1);
    }

    const filteredAccountTraits = filter(accountTraits, (trait) => {
      console.log('THIS IS TRAIT', trait);
      return (
        !startsWith(trait.name, 'sherlock_') && trait.name !== 'created_at'
      );
    });
    mappedTraits = mappedTraits
      .concat(filteredAccountTraits)
      .filter((trait) => trait.value);
  }

  return <TraitList traits={mappedTraits} />;
};
