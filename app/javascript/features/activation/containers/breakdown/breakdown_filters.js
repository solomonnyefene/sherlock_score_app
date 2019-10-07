import React, { useState, useEffect } from 'react';
import { toJS } from 'mobx';
import extend from 'lodash/extend';

import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import Segment from 'features/segments/stores/models/segment';
import Collapse from 'components/collapse/collapse';
import BasicFilter from 'features/activation/components/breakdown/basic_filters';
import Footer from 'features/activation/components/breakdown/filter_footer';
import CriteriaFilter from 'features/activation/components/details/criteria_filter';

const Filter = ({ data, segment, scope, score, onClickApply, onClickClear }) => {
  const [collapseOpened, setCollapseOpened] = useState(false);
  const [filter, setFilter] = useState([]);
  const [steps, setSteps] = useState({
    include: [],
    exclude: []
  });
  const [filterSegment, setFilterSegment] = useState(
    new Segment(null, extend({ filterValues: [] }, DEFAULT_SEGMENT))
  );

  useEffect(() => {
    const _steps = toJS(data.steps);
    const _segment = segment;

    setSteps(_steps);
    setFilterSegment(_segment)
  }, [data]);

  const onUpdateFilter = (_filter, _segment) => {
    setFilter(_filter);
    setSegment(_segment);
  };

  const handleCriteriaChange = _steps => {
    setSteps(_steps);
  };

  const handleOnClickApply = () => {    
    const filters = {
      filter,
      steps
    };

    onClickApply(filters, filterSegment);
  };

  const content = [
    <BasicFilter onUpdate={onUpdateFilter} segment={filterSegment} />,
    <CriteriaFilter
      scope={scope}
      score={score}
      onChangeCriteria={handleCriteriaChange}
      steps={steps}
    />
  ];

  return (
    <Collapse
      opened={collapseOpened}
      onClickOpen={() => setCollapseOpened(!collapseOpened)}
      title="Filters"
    >
      <Container>
        {content.map((item, key) => (
          <ItemContainer last={key === content.length - 1}>
            {item}
          </ItemContainer>
        ))}
      </Container>
      <Footer
        onClickClear={onClickClear}
        onClickCancel={() => setCollapseOpened(false)}
        onClickApply={handleOnClickApply}
      />
    </Collapse>
  );
};

const ItemContainer = ({ last, children, ...props }) => (
  <section
    css={{
      width: '50%',
      padding: '25px',
      borderRight: '2px',
      borderRightWidth: last ? '0px' : '2px',
      borderRightColor: '#dddddd',
      borderRightStyle: 'solid'
    }}
    {...props}
  >
    {children}
  </section>
);

const Container = props => <div css={{ display: 'flex' }} {...props} />;

export default Filter;
