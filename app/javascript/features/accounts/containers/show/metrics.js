import React, { useRef, useState, useEffect, Fragment } from 'react';
import moment from 'moment';
import map from 'lodash/map';
import find from 'lodash/find';
import minBy from 'lodash/minBy';
import maxBy from 'lodash/maxBy';
import filter from 'lodash/filter';

import api from 'api';
import styles from './graph.module.scss';
import ScoreGraph from './graph';
import GenericGraph from 'components/charts/line';
import Select from 'components/km_select';
import TabbedMetric from 'components/tabbed_metric';
import { track } from 'util/track';
import { round } from 'util/format';
import {
  accountAdoptionsPath,
  accountFrequenciesPath,
} from 'features/accounts/routes/helpers';
import ScoresStore from 'features/score/stores/stores';
import { isEmpty } from 'lodash';

const LOOKBACK_OPTIONS = [
  { name: 'Today', ago: 'today', short: 'today', key: 0 },
  {
    name: 'Yesterday',
    ago: 'yesterday',
    short: 'yesterday',
    score: 'Daily',
    key: 1,
  },
  {
    name: 'Last 7 days',
    ago: '7 days ago',
    short: '7-days',
    score: 'Weekly',
    key: 7,
  },
  {
    name: 'Last 30 days',
    ago: '30 days ago',
    short: '30-days',
    score: 'Monthly',
    key: 30,
  },
  { name: 'Last 60 days', ago: '60 days ago', short: '60-days', key: 60 },
  { name: 'Last 90 days', ago: '90 days ago', short: '90-days', key: 90 },
];

export default ({
  id,
  currentAdoption = {},
  currentFrequency = {},
  scoreOverTime = [],
  setLookback = () => {},
  lookback,
}) => {
  const firstUpdate = useRef(true);

  const [frequency, setFrequency] = useState([]);
  const [adoptionRate, setAdoptionRate] = useState([]);

  const [frequencyFetched, setFrequencyFetched] = useState(false);
  const [adoptionRateFetched, setAdoptionRateFetched] = useState(false);

  const [request, setRequest] = useState({
    url: null,
    callback: null,
  });

  useEffect(() => {
    const { url, callback } = request;

    const call = async () => {
      const response = await api.get(url);
      callback(response);
    };

    if (url) {
      call();
    }
  }, [request]);

  useEffect(() => {
    if (firstUpdate.current) {
      firstUpdate.current = false;
      return;
    }

    const call = async (url, callback) => {
      const response = await api.get(url);
      callback(response);
    };

    const adoptionsUrl = `${accountAdoptionsPath(id)}?lookback=${lookback}`;
    const frequenciesUrl = `${accountFrequenciesPath(id)}?lookback=${lookback}`;

    call(adoptionsUrl, ({ over_time }) => {
      setAdoptionRate(over_time);
      setAdoptionRateFetched(true);
    });

    // call(frequenciesUrl, ({ over_time }) => {
    //   setFrequency(over_time);
    //   setFrequencyFetched(true);
    // });
  }, [id, lookback]);

  useEffect(() => {
    setRequest({
      url: `${accountFrequenciesPath(id)}?lookback=${lookback}`,
      callback: ({ over_time }) => {
        setFrequency(over_time);
        setFrequencyFetched(true);
      },
    });
  }, [id, lookback]);

  const buildGraph = ({ title, data, dataKey, domain }) => {
    const mapData = (data) =>
      map(data, (item) => ({
        ...item,
        date: moment().subtract(item.days_ago, 'days').format('ll'),
      }));

    const mappedData = mapData(data);

    return (
      <div className={styles.chartContainer}>
        <div className={styles.chartTitle}>
          <h6>{title}</h6>
          <div className={styles.selectContainer}>
            <Select
              value={lookback}
              options={LOOKBACK_OPTIONS}
              onChange={({ key }) => setLookback(key)}
            />
          </div>
        </div>
        <div className={styles.chart}>
          {data && (
            <GenericGraph
              id={id}
              hideDate
              data={mappedData.reverse()}
              domain={domain}
              yDataKey={dataKey}
              lookback={lookback}
              onChangeLookback={setLookback}
            />
          )}
        </div>
      </div>
    );
  };

  const getMetrics = () => {
    let lastScore = { score: 0, days_ago: 0 };
    const { currentScore: storeScore } = ScoresStore;

    const dayAgoScore = find(scoreOverTime, { days_ago: 1 });
    const mostRecentScore = find(scoreOverTime, { days_ago: 0 });

    if (mostRecentScore) {
      lastScore = mostRecentScore;
    } else {
      lastScore = dayAgoScore ? dayAgoScore : lastScore;
    }

    const activeUsers = filter(
      scoreOverTime,
      ({ days_ago }) => days_ago < lookback
    );
    const maxActiveUsers = maxBy(activeUsers, 'active_users');
    const activeUsersDomain = maxActiveUsers
      ? [0, maxActiveUsers.active_users + 2]
      : null;

    const lookbackScore = find(scoreOverTime, { days_ago: lookback });
    const lookbackText = find(LOOKBACK_OPTIONS, { key: lookback }).ago;
    const scoreLookback = find(LOOKBACK_OPTIONS, { key: storeScore.lookback });

    const {
      name: scoreLookbackName,
      score: scoreLookbackRelative,
    } = scoreLookback;

    const currentScore = lastScore.score;
    const currentActiveUsers = lastScore ? lastScore.active_users : 0;
    const currentAdoptionRate = currentAdoption.rate || 0;
    let currentFrequencyCount = 0;

    const previousScore = lookbackScore ? lookbackScore.score : 0;
    const previousActiveUsers = lookbackScore ? lookbackScore.active_users : 0;
    const previousAdoptionRate = currentAdoption.previous || 0;
    let previousFrequencyCount = 0;

    if (!isEmpty(frequency)) {
      currentFrequencyCount = frequency[0].days_active;
      previousFrequencyCount = frequency.slice(-1)[0].days_active;
    }

    const frequencyTitle = (
      <Fragment>
        <span>{currentFrequencyCount}</span>
        <span style={{ fontSize: '24px' }}>{` / ${storeScore.lookback}`}</span>
      </Fragment>
    );

    return [
      {
        key: 'score',
        name: 'Engagement Score',
        percentage: Number(currentScore),
        metric: round(currentScore * 100, 1),
        current: round(currentScore * 100, 1),
        previous: round(previousScore * 100, 1),
        deltaLabel: lookbackText,
        render: () => (
          <ScoreGraph
            lite
            id={id}
            lookback={lookback}
            scoreOverTime={scoreOverTime}
            onChangeLookback={setLookback}
          />
        ),
      },
      {
        key: 'adoption',
        name: `Adoption - ${scoreLookbackName}`,
        metric: `${currentAdoptionRate}%`,
        current: currentAdoptionRate,
        previous: previousAdoptionRate,
        deltaLabel: lookbackText,
        onClick: () => {
          track('Account detail Adoption tab viewed');

          if (!adoptionRateFetched) {
            setRequest({
              url: `${accountAdoptionsPath(id)}?lookback=${lookback}`,
              callback: ({ over_time }) => {
                setAdoptionRate(over_time);
                setAdoptionRateFetched(true);
              },
            });
          }
        },
        render: () =>
          buildGraph({
            data: adoptionRate,
            dataKey: 'adoption_rate',
            title: 'Adoption Rate',
            domain: [0, 100],
          }),
      },
      {
        key: 'frequency',
        name: 'Frequency',
        metric: frequencyTitle,
        current: currentFrequencyCount,
        previous: previousFrequencyCount,
        deltaLabel: lookbackText,
        onClick: () => {
          track('Account detail Frequency tab viewed');

          if (!frequencyFetched) {
            setRequest({
              url: `${accountFrequenciesPath(id)}?lookback=${lookback}`,
              callback: ({ over_time }) => {
                setFrequency(over_time);
                setFrequencyFetched(true);
              },
            });
          }
        },
        render: () =>
          buildGraph({
            data: frequency,
            dataKey: 'days_active',
            title: 'Frequency',
            domain: [0, storeScore.lookback],
          }),
      },
      {
        key: 'activeUsers',
        name: `${scoreLookbackRelative} active users`,
        metric: currentActiveUsers,
        current: currentActiveUsers,
        previous: previousActiveUsers,
        deltaLabel: lookbackText,
        onClick: () => track('Account detail Active users viewed'),
        render: () =>
          buildGraph({
            data: activeUsers,
            dataKey: 'active_users',
            title: 'Active users',
            domain: activeUsersDomain,
          }),
      },
    ];
  };

  return (
    <TabbedMetric
      fullWidth
      breakLine
      smallTitle
      lookback={7}
      tabs={getMetrics()}
    />
  );
};
