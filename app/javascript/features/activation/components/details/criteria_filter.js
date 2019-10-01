import React from 'react';
import PropTypes from 'prop-types';

import Subheading from 'components/subheading';
import Humanize from 'features/humanize/components/activation_criteria';
import ListHeader from 'features/activation/components/shared/list_header';
import ActivationFilter from 'features/activation/components/shared/activation_filter';
import MatchSelect from 'features/activation/components/details/match_select';

const CriteriaFilter = ({ criteria }) => (
  <div>
    <Subheading>Activation criteria</Subheading>
    <Header>
      <ListHeader>
        <MatchSelect />
      </ListHeader>
    </Header>
    <section>
      {criteria.map((item, index) => (
        <ActivationFilter key={index} title={<Humanize value={item} />} />
      ))}
    </section>
  </div>
);

const Header = props => (
  <section
    css={{
      margin: '20px 0'
    }}
    {...props}
  />
);

CriteriaFilter.propTypes = {
  criteria: PropTypes.arrayOf(PropTypes.object).isRequired
};

export default CriteriaFilter;
