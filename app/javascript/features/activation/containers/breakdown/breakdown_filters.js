import React from 'react';

import Collapse from 'components/collapse/collapse';
import BasicFilter from 'features/activation/components/breakdown/basic_filters';
import Footer from 'features/activation/components/breakdown/filter_footer';
import CriteriaFilter from 'features/activation/components/details/criteria_filter';

// @TODO remove mock data
const mockData = [
  {
    criteria: 'invited teammate',
    frequencyOccurrence: 'more_than',
    frequencyValue: 1,
    period: {
      isEver: true,
      definition: {
        unit: '',
        units: '',
        label: 'ever',
        suffix: ''
      }
    }
  },
  {
    criteria: 'invited teammate',
    frequencyOccurrence: 'more_than',
    frequencyValue: 1,
    period: {
      isEver: true,
      definition: {
        unit: '',
        units: '',
        label: 'ever',
        suffix: ''
      }
    }
  }
];

const content = [<BasicFilter />, <CriteriaFilter criteria={mockData} />];

const Filter = () => {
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
        onClickApply={() => console.log('Apply')}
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
