import React from 'react';

import CriteriaSelector from 'features/activation/components/details/criteria_selector';
import CriteriaList from 'features/activation/components/breakdown/criteria_list';

const Spreadsheet = ({ data: { criteriaData, criteriaList }, style }) => {
  const handleCriteriaSelection = criteria => {
    // @TODO: Implement handleCriteriaSelection
    console.log('Clicked criteria!', criteria);
  };

  return (
    <Container style={style}>
      <CriteriaSelector
        criteria={criteriaData}
        onClickCriteria={handleCriteriaSelection}
      />
      <CriteriaList data={criteriaList} />
    </Container>
  );
};

const Container = props => (
  <div
    css={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '0 10%',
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
