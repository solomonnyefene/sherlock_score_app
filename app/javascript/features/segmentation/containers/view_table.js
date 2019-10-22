import React, { useEffect } from 'react';
import PropTypes from 'prop-types';

import useFetch, { method } from 'util/hooks/use_fetch';
import { viewPath } from 'features/segmentation/routes/helpers';
import ViewTable from 'features/segmentation/components/view_table';

const GROUP = 'group';
const USER = 'user';

const ViewTableContainer = ({ scope, segmentation_trait_id, segmentation_trait_value_id }) => {
  const displayScope = scope === USER ? 'user' : 'account';

  const [response = { results: [] }, isLoading, isError, doUpdate] = useFetch({
    method: method.GET,
    url: viewPath({
      scope: displayScope,
      segmentation_trait_id,
      segmentation_trait_value_id,
    }),
    condition: () => segmentation_trait_value_id
  });

  useEffect(doUpdate, [segmentation_trait_id, segmentation_trait_value_id]);

  const data = response.results || [];

  return (
    <ViewTable
      data={data}
      displayScope={displayScope}
    />
  );
};

ViewTableContainer.propTypes = {
  scope: PropTypes.oneOf(['group', 'user']).isRequired,
  segmentation_trait_id: PropTypes.number,
  segmentation_trait_value_id: PropTypes.number
};

export default ViewTableContainer;
