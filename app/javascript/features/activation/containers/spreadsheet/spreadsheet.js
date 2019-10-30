import React, { useState } from 'react';
import QueryString from 'query-string';

import ActivationTable from 'features/activation/containers/activation_table/activation_table';
import CriteriaList from 'features/activation/components/breakdown/criteria_list';
import CriteriaSelector from 'features/activation/components/details/criteria_selector';
import Loading from 'components/loading';
import { track } from 'util/track';

const Spreadsheet = ({
  data: { breakdown, criteriaData, tableData },
  handleOffset,
  handleSort,
  offset,
  sort,
  onChangeSpreadsheet,
  registerResetFn,
  scope,
  score,
  search,
  steps,
  loading
}) => {
  const [facets, setFacets] = useState([]);
  const { by } = QueryString.parse(search);

  const handleFilter = _facets => {
    setFacets(_facets);
    track('Activation Detail activation filtered ');
    onChangeSpreadsheet(_facets);
  };

  return (
    <Container>
      <section css={{ flexBasis: '15%' }}>
        <CriteriaSelector
          criteria={criteriaData}
          onClickCriteria={handleFilter}
          scope={scope}
          steps={steps}
          facets={facets}
        />
      </section>
      {loading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            width: '68%',
            marginTop: '30px'
          }}
        >
          <Loading />
        </div>
      ) : (
        <>
          <div css={{ width: 553 }}>
            <ActivationTable
              by={by}
              facets={facets}
              handleOffset={handleOffset}
              handleSort={handleSort}
              offset={offset}
              sort={sort}
              registerResetPaginationFn={registerResetFn}
              scope={scope}
              tableData={tableData}
            />
          </div>
          <section css={{ flexBasis: '25%' }}>
            <CriteriaList scope={scope} score={score} breakdown={breakdown} />
          </section>
        </>
      )}
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      alignItems: 'flex-start',
      backgroundColor: '#fff',
      borderColor: '#ddd',
      borderStyle: 'solid',
      borderWidth: 2,
      borderTopWidth: 0,
      display: 'flex',
      justifyContent: 'space-around',
      padding: '2rem'
    }}
    {...props}
  />
);

export default Spreadsheet;
