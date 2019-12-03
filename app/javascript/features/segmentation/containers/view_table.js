import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import isNil from 'lodash/isNil';

import useFetch, { method } from 'util/hooks/use_fetch';
import { viewPath } from 'features/segmentation/routes/helpers';
import ViewTable from 'features/segmentation/components/view_table';

const GROUP = 'group';
const USER = 'user';

const ViewTableContainer = ({
  scope,
  active,
  segmentId,
  segmentationTraitId,
  segmentationTraitValueId,
  semijoin,
  activation
}) => {
  const displayScope = scope === USER ? 'user' : 'account';

  const [response = { results: [] }, isLoading, isError, doUpdate] = useFetch({
    method: method.GET,
    url: viewPath({
      scope: displayScope,
      active,
      segmentId,
      segmentationTraitId,
      segmentationTraitValueId,
      semijoin,
      activation
    }),
    condition: () => !isNil(segmentationTraitValueId)
  });

  useEffect(doUpdate, [
    active,
    segmentId,
    segmentationTraitId,
    segmentationTraitValueId
  ]);

  const data = response.results || [];

  return <ViewTable data={data} displayScope={displayScope} />;
};

ViewTableContainer.propTypes = {
  scope: PropTypes.oneOf(['group', 'user']).isRequired,
  segmentationTraitId: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string
  ]),
  segmentationTraitValueId: PropTypes.number
};

export default ViewTableContainer;
