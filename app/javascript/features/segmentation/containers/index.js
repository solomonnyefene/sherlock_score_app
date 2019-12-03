import PropTypes from 'prop-types';
import React, { useState, useEffect } from 'react';
import Select from 'react-select';
import unescape from 'unescape';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import Graph from 'features/segmentation/components/graph';
import GroupButton from 'components/group_button';
import Table from 'features/segmentation/components/table';
import ViewTable from 'features/segmentation/containers/view_table';
import Loading from 'components/loading';
import styles from './index.module.scss';
import traitsStore from 'features/traits/stores/traits';
import useFetch, { method } from 'util/hooks/use_fetch';
import { segmentationPath } from 'features/segmentation/routes/helpers';
import { track } from 'util/track';
import theme from 'lib/ui_common/score_theme.module.scss';

const USER = 'user';

const sherlockOptions = [
  {
    label: 'Engagement score',
    value: 'score'
  },
  {
    label: 'Activation',
    value: 'activation'
  },
  // These are commented because we don't have the breakdown logic in place
  // {
  //   label: 'Adoption - last 7 days',
  //   value: 'recent_adoption'
  // },
  // {
  //   label: 'Adoption - all time',
  //   value: 'overall_adoption'
  // },
  {
    label: 'Tenure',
    value: 'tenure'
  }
];
const Segmentation = ({ scope, segmentId }) => {
  const traits = traitsStore.traits.alphabetize;
  const scopedTraits = traits.filter(item => item.scope === scope);
  const filteredTraits = scopedTraits
    .filter(trait => !trait.name.startsWith('sherlock_'))
    .map(trait => ({
      value: trait.id,
      label: unescape(trait.name)
    }));

  const traitOptions = [
    {
      label: 'SHERLOCK TRAITS',
      options: sherlockOptions
    },
    {
      label: 'CUSTOM TRAITS',
      options: filteredTraits
    }
  ];

  const [trait, setTrait] = useState(null);
  const [active, setActive] = useState(true);
  const [view, setView] = useState(null);

  const [response = { values: [] }, isLoading, isError, doUpdate] = useFetch({
    method: method.GET,
    url: segmentationPath({
      trait: trait && trait.value,
      scope,
      active,
      segment: segmentId,
      limit: 9
    }),
    condition: () => trait
  });

  useEffect(doUpdate, [trait, active, segmentId]);
  useEffect(() => setView(null), [trait, active, segmentId]);

  const data = response.values || [];

  const displayScope = scope === USER ? 'user' : 'account';

  const changeTrait = newTrait => {
    track(`Segment segmented - ${displayScope}`);
    setTrait(newTrait);
  };

  const onSetView = newView => {
    setView(view && view.id === newView.id ? null : newView);
  };

  const headerContent = () => {
    return view && view.value ? (
      <div
        css={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between'
        }}
      >
        <div>
          <span
            css={{
              background: view.fill,
              borderRadius: 5,
              display: 'inline-block',
              height: 10,
              marginRight: 10,
              width: 10
            }}
          />
          <span
            css={{
              fontSize: 18,
              fontWeight: 'bold'
            }}
          >
            {view.value}
          </span>
        </div>
        <FontAwesomeIcon
          css={{ cursor: 'pointer' }}
          icon={['fas', 'times-circle']}
          onClick={() => setView(null)}
        />
      </div>
    ) : (
      <span
        css={{
          fontSize: 18,
          fontWeight: 'bold'
        }}
      >
        {`${trait.label} values`}
      </span>
    );
  };

  return (
    <div>
      <section className={styles.segmentSection}>
        <div className={styles.selectorWrapper}>
          <Select
            options={traitOptions}
            value={trait}
            onChange={changeTrait}
            placeholder="select trait"
            styles={{
              groupHeading: () => ({
                color: styles.grayMidnight,
                fontSize: '12px',
                margin: '0 4px 8px 8px',
                fontWeight: '700'
              })
            }}
          />
        </div>
        <label className={styles.selectorLabel}>
          Choose a trait to segment further
        </label>
      </section>
      {!trait && (
        <section className={styles.emptySection}>
          <div className={styles.arrow} />
          <h3>Please select a trait to segment</h3>
          <h5>We'll break it down and show you insights</h5>
        </section>
      )}
      {trait && (
        <section className={styles.dataSection}>
          <header>
            <h5>
              {response.total && response.total.toLocaleString('en')} trait
              value
              {response.total === 1 ? '' : 's'}
            </h5>
            <aside>
              <GroupButton
                onClick={setActive}
                value={active}
                className={styles.customGroup}
                buttons={[
                  {
                    title: `Active ${displayScope}s`,
                    value: true
                  },
                  {
                    title: `Total ${displayScope}s`,
                    value: false
                  }
                ]}
              />
            </aside>
          </header>
          <main className={styles.mainData}>
            {data.length ? (
              <>
                <div className={styles.graph}>
                  <Graph
                    data={data}
                    view={view}
                    onSelectView={newView =>
                      !newView.disable_breakdown && setView(newView)
                    }
                  />
                </div>
                <div className={styles.table}>
                  <div className={styles.viewHeader}>{headerContent()}</div>
                  {view && view.value ? (
                    <div>
                      <ViewTable
                        scope={scope}
                        active={active}
                        segmentId={segmentId}
                        segmentationTraitId={trait && trait.value}
                        segmentationTraitValueId={view && view.id}
                        semijoin={view && view.semijoin}
                        activation={view && view.activation}
                      />
                    </div>
                  ) : (
                    <Table
                      scope={scope}
                      data={data}
                      active={active}
                      onSelectTrait={newView =>
                        !newView.disable_breakdown && setView(newView)
                      }
                    />
                  )}
                </div>
              </>
            ) : (
              <div className={styles.loading}>
                <Loading />
              </div>
            )}
          </main>
        </section>
      )}
    </div>
  );
};

Segmentation.propTypes = {
  scope: PropTypes.oneOf(['group', 'user']).isRequired,
  segmentId: PropTypes.number
};

Segmentation.defaultProps = {
  segmentId: 0
};

export default Segmentation;
