import React, { useState } from 'react';
import QueryString from 'query-string';
import { css } from '@emotion/core';

import CriteriaSelector from 'features/activation/components/details/criteria_selector';
import CriteriaList from 'features/activation/components/breakdown/criteria_list';
import ActivationTable from 'features/activation/containers/activation_table/activation_table';

const Spreadsheet = ({
  data: { criteriaData, breakdown, tableData  },
  registerResetFn,
  search,
  style,
  scope,
  score,
  steps,
  offset,
  onChangeSpreadsheet,
  handleSort,
  handleOffset
}) => {
  const [facets, setFacets] = useState([]);
  const { by } = QueryString.parse(search);

  const handleFilter = (_facets) => {
    setFacets(_facets)
    onChangeSpreadsheet(_facets)
  }

  return (
    <Container style={style}>
      <section style={{ width: '15%' }}>
        <CriteriaSelector
          criteria={criteriaData}
          onClickCriteria={handleFilter}
          scope={scope}
          steps={steps}
        />
      </section>
      <ActivationTable
        tableData={tableData}
        scope={scope}
        facets={facets}
        by={by}
        registerResetPaginationFn={registerResetFn}
        handleSort={handleSort}
        handleOffset={handleOffset}
        offset={offset}
      />
      <section style={{ width: '25%' }}>
        <CriteriaList scope={scope} score={score} breakdown={breakdown} />
      </section>
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      padding: '2em 2.5%',
      alignItems: 'flex-start',
      justifyContent: 'space-around',
      backgroundColor: '#ffffff',
      borderStyle: 'solid',
      borderWidth: '2px',
      borderTopWidth: '0px',
      borderColor: '#dddddd'
    }}
    {...props}
  />
);

export default Spreadsheet;
