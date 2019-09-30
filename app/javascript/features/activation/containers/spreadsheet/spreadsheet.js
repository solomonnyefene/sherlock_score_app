import React from 'react';
import QueryString from 'query-string';

import CriteriaSelector from 'features/activation/components/details/criteria_selector';
import CriteriaList from 'features/activation/components/breakdown/criteria_list';
import ActivationTable from 'features/activation/containers/activation_table/activation_table';

const Spreadsheet = ({
  data: { criteriaData, criteriaList },
  selectedSegment,
  registerResetFn,
  search,
  style
}) => {
  const handleCriteriaSelection = criteria => {
    // @TODO: Implement handleCriteriaSelection
    console.log('Clicked criteria!', criteria);
  };

  const { by } = QueryString.parse(search);

  return (
    <Container style={style}>
      <section style={{ width: '15%' }}>
        <CriteriaSelector
          criteria={criteriaData}
          onClickCriteria={handleCriteriaSelection}
        />
      </section>
      <ActivationTable
        // @TODO: Implement percentage
        accountPercentage={40}
        by={by}
        registerResetPaginationFn={registerResetFn}
        segment={selectedSegment}
      />
      <CriteriaList data={criteriaList} />
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      padding: '2em 2.5%',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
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
