import React from 'react';
import { v4 as uuid } from 'uuid';
import isNil from 'lodash/isNil';
import filter from 'lodash/filter';
import findIndex from 'lodash/findIndex';
import cloneDeep from 'lodash/cloneDeep';
import startsWith from 'lodash/startsWith';

import NoTenure from 'components/no_tenure';
import AdoptionRate from 'components/adoption_rate';
import TraitList from 'components/trait_list';
import { Link } from 'react-router-dom';
import { lastActive, tenure } from 'util/format';
import styles from 'components/trait_list.module.scss';

export default ({
  traits,
  firstSeen,
  lastSeen,
  account,
  scoreId,
  lookback,
  rawScore,
  scoringProfileEvents,
  overallScoredEvents,
  recentlyScoredEvents,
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
    { id: uuid(), value: '-', visible: true, name: 'Account' },
    { id: uuid(), value: '-', visible: true, name: 'Last active' },
    { id: uuid(), value: '-', visible: true, name: 'Tenure', className },
    { id: uuid(), value: '-', visible: true, name: adoptionRateLabel },
    { id: uuid(), value: '-', visible: true, name: 'Adoption - all time' },
    { id: uuid(), value: '-', visible: true, name: 'Raw Engagement Score' },
  ];

  if (traits) {
    if (account && account.id) {
      mappedTraits[0].value = (
        <Link
          className={styles.ellipsis}
          to={`/scores/${scoreId}/accounts/${account.id}`}
        >
          {account.name || account.id}
        </Link>
      );
    }

    mappedTraits[1].value = lastActive(lastSeen);
    mappedTraits[5].value = rawScore && rawScore.toString();
    mappedTraits[2].value = isNil(firstSeen) ? <NoTenure /> : tenure(firstSeen);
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
      return (
        trait.name &&
        !startsWith(trait.name, 'sherlock_') &&
        trait.name.toLowerCase().indexOf('email') === -1 &&
        trait.name !== 'created_at'
      );
    });
    mappedTraits = mappedTraits
      .concat(filteredAccountTraits)
      .filter((trait) => trait.value);
  }

  return <TraitList traits={mappedTraits} />;
};
