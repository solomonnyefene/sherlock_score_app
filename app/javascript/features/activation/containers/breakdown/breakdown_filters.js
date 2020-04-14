import React, { useState, useEffect } from 'react';
import { css } from '@emotion/core';
import { toJS } from 'mobx';
import extend from 'lodash/extend';

import { DEFAULT_SEGMENT } from 'features/segments/constants/defaults';
import Segment from 'features/segments/stores/models/segment';
import Collapse from 'components/collapse/collapse';
import BasicFilter from 'features/activation/components/breakdown/basic_filters';
import Footer from 'features/activation/components/breakdown/filter_footer';
import CriteriaFilter from 'components/criteria_filter_data_fetch';
import { track } from 'util/track';

const Filter = ({
  data,
  segment,
  count,
  scope,
  score,
  onClickApply,
  onClickClear,
}) => {
  const [collapseOpened, setCollapseOpened] = useState(false);
  const [filter, setFilter] = useState({
    operands: [],
    type: '',
  });
  const [steps, setSteps] = useState({
    include: [],
    exclude: [],
  });
  const [filterSegment, setFilterSegment] = useState(segment);
  const [filterCount, setFilterCount] = useState(count);

  useEffect(() => {
    const _steps = toJS(data.steps);

    setSteps(_steps);
    setFilterSegment(segment);
    setFilterCount(count);
  }, [count, data, scope, segment]);

  const onUpdateFilter = (_filter, _segment) => {
    const newFilterCount =
      _filter.operands.length + steps.include.length + steps.exclude.length;

    setFilterCount(newFilterCount);
    setFilter(_filter);
    setFilterSegment(_segment);
  };

  const handleCriteriaChange = (_steps) => {
    const newFilterCount =
      filter.operands.length + _steps.include.length + _steps.exclude.length;

    setFilterCount(newFilterCount);
    setSteps(_steps);
  };

  const handleOnClickApply = () => {
    const filters = {
      filter,
      steps,
    };

    track('Activation Detail Filter added');
    onClickApply(filters, filterSegment, filterCount);
    setCollapseOpened(false);
  };

  const resetState = () => {
    setFilterCount(0);
    setFilter({
      operands: [],
      type: '',
    });
    setFilterSegment(
      new Segment(null, extend({ filterValues: [] }, DEFAULT_SEGMENT))
    );
    setSteps({
      include: [],
      exclude: [],
    });
  };

  const handleClickClear = () => {
    resetState();
    onClickClear();
  };

  const content = [
    <BasicFilter
      onUpdate={onUpdateFilter}
      segment={filterSegment}
      scope={scope}
    />,
    <CriteriaFilter
      scope={scope}
      score={score}
      onChangeCriteria={handleCriteriaChange}
      steps={steps}
    />,
  ];

  const FilterTitle = () => (
    <Container alignItems="center">
      <Title>Filters</Title>
      <Counter>{filterCount}</Counter>
    </Container>
  );

  return (
    <Collapse
      opened={collapseOpened}
      onClickOpen={() => setCollapseOpened(!collapseOpened)}
      title={<FilterTitle />}
    >
      <Container>
        {content.map((item, key) => (
          <ItemContainer
            key={`filter-${key}`}
            last={key === content.length - 1}
          >
            {item}
          </ItemContainer>
        ))}
      </Container>
      <Footer
        onClickClear={handleClickClear}
        onClickCancel={() => setCollapseOpened(false)}
        onClickApply={handleOnClickApply}
        hasFilter={filterCount > 0}
      />
    </Collapse>
  );
};

const ItemContainer = ({ last, children, ...props }) => (
  <section
    css={css`
      width: 50%;
      padding: 25px;
      border-right: '2px';
      border-right-width: ${last ? '0' : '2'}px;
      border-right-color: #dddddd;
      border-right-style: solid;

      .list_header-module__container___3ob8F {
        .css-1m5wzp6-className {
          text-transform: uppercase;
        }
      }
    `}
    {...props}
  >
    {children}
  </section>
);

const Container = ({ alignItems = 'stretch', ...props }) => (
  <div css={{ display: 'flex', alignItems: alignItems }} {...props} />
);

const Title = (props) => (
  <h4
    css={{
      fontSize: '1.2em',
      color: 'black',
      margin: '0 0 0 1em',
    }}
    {...props}
  />
);

const Counter = (props) => (
  <span
    css={{
      fontSize: '1em',
      color: 'white',
      backgroundColor: '#3D3D3D',
      padding: '5px 10px',
      borderRadius: '25%',
      marginLeft: '15px',
    }}
    {...props}
  />
);
export default Filter;
