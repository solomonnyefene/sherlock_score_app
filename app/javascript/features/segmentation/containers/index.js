import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import Select from 'react-select';
import unescape from 'unescape';

import useFetch, { method } from "util/hooks/use_fetch";
import { segmentationPath } from "features/segmentation/routes/helpers";
import traitsStore from 'features/traits/stores/traits';
import GroupButton from 'components/group_button';
import Graph from 'features/segmentation/components/graph';
import Table from 'features/segmentation/components/table';
import styles from './index.module.scss';

const GROUP = 'group';
const USER = 'user';

const Segmentation = ({ scope, segmentId }) => {
  const traits = traitsStore.traits.alphabetize;
  const scopedTraits = traits.filter(item => item.scope === scope);
  const traitOptions = scopedTraits
    .filter(trait => !trait.name.startsWith('sherlock_'))
    .map(trait => ({
      value: trait.id, label: unescape(trait.name),
    }));

  const [trait, setTrait] = useState(traitOptions[0])
  const [active, setActive] = useState(true)

  console.log(segmentId)
  const [response = {values: []}, isLoading, isError, doUpdate] = useFetch({
    method: method.GET,
    url: segmentationPath({ trait: trait.value, scope, active, segment: segmentId })
  });

  useEffect(doUpdate, [trait, active])

  const data = response.values || []

  return (
    <div>
      <section className={styles.segmentSection}>
        <div className={styles.selectorWrapper}>
          <Select options={traitOptions} value={trait} onChange={setTrait} />
        </div>
        <label className={styles.selectorLabel}>
          Choose a trait to segment further
        </label>
      </section>

      <section className={styles.dataSection}>
        <header>
          <h5>
            {data.length - 1}
            {data.length >= 6 ? '+' : ''} trait value{data.length === 2 ? '' : 's'}
          </h5>
          <aside>
            <GroupButton
                onClick={setActive}
                value={active}
                className={styles.customGroup}
                buttons={[
                  {
                    title: `Active ${scope === USER ? 'users' : 'accounts'}`,
                    value: true
                  },
                  {
                    title: `Total ${scope === USER ? 'users' : 'accounts'}`,
                    value: false
                  }
                ]}
            />
          </aside>
        </header>
        <main className={styles.mainData}>
          <div className={styles.graph}>
            <Graph data={data} />
          </div>
          <div className={styles.table}>
            <Table scope={scope} data={data} active={active} />
          </div>
        </main>
      </section>
    </div>
  )
}

Segmentation.propTypes = {
  scope: PropTypes.oneOf(['group', 'user']).isRequired,
  segmentId: PropTypes.number.isRequired,
};

export default Segmentation;
