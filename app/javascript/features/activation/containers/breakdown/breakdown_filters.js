import React, { useState } from 'react';
import { toJS } from 'mobx';

import Collapse from 'components/collapse/collapse';
import BasicFilter from 'features/activation/components/breakdown/basic_filters';
import Footer from 'features/activation/components/breakdown/filter_footer';
import CriteriaFilter from 'features/activation/components/details/criteria_filter';

const Filter = ({ scope, score, onClickApply }) => {
  const [filter, setFilter] = useState([]);
  const [steps, setSteps] = useState({});

  const onUpdateFilter = values => {
    setFilter(values)
  };

  const handleCriteriaChange = _steps =>  {
    setSteps(_steps)
  }

  const content = [
    <BasicFilter onUpdate={onUpdateFilter} />,
    <CriteriaFilter scope={scope} score={score} onChangeCriteria={handleCriteriaChange} />
  ];

  return (
    <Collapse title="Filters">
      <Container>
        {content.map((item, key) => (
          <ItemContainer last={key === content.length - 1}>
            {item}
          </ItemContainer>
        ))}
      </Container>
      <Footer
        onClickClear={() => console.log('Clear')}
        onClickCancel={() => console.log('Cancel')}
        onClickApply={() => onClickApply(filter)}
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
