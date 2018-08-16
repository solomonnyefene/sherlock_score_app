import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes } from 'mobx-react';
import { injectStores } from 'lib/stores';
import { get } from 'lodash';
import lookup from 'decorators/simple_lookup';
import Results from 'features/segments/components/show/results';

const stores = {
  segmentsStore: 'segmentsStore',
  scoresStore: 'scoresStore',
};

const path = ({ scoresStore, id }) => {
  const scoreId = scoresStore.currentScoreId;

  return `/app/scores/${scoreId}/segment_queries/${id}`;
};

const shouldUpdate = (prevProps, props) => {
  return (
    prevProps.currentScore.id !== props.currentScore.id ||
    prevProps.scope !== props.scope ||
    prevProps.id !== props.id
  );
};

@injectStores(stores)
@lookup({ path, shouldUpdate })
@observer
class ResultsContainer extends Component {
  static propTypes = {
    id: PropTypes.number.isRequired,
    segmentsStore: MobxTypes.observableObject.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
    lookup: PropTypes.object,
  };

  render () {
    const { lookup, scope, segmentsStore, id } = this.props;
    const segment = segmentsStore.segments.get(id);
    const total = get(lookup, 'total', 0);
    const data = get(lookup, 'results', []);

    return (
      <Results
        total={data.length}
        data={data}
        isLoading={!lookup}
        scope={segment.scope}
      />
    );
  }
}

  // TODO: sort and pagination
    // onSort = ({ sortBy, sortDirection }) => this.props.data.fetchMore({
  //   variables: { by: sortBy, order: sortDirection },
  //   updateQuery: (prev, { fetchMoreResult }) => {
  //     if (!fetchMoreResult) {
  //       return prev
  //     }

  //     return {
  //       ...prev,
  //       segment: {
  //         ...prev.segment,
  //         activeSubjects: fetchMoreResult.segment.activeSubjects
  //       }
  //     }
  //   }
  // })

  //       {viewConditions && (
  //
  //   </div>
  //   <Paginator
  //     onPageChange={this.onPageChange}
  //     total={segment.activeSubjects.total}
  //     perPage={segment.activeSubjects.first}
  //     totalPages={Math.ceil(segment.activeSubjects.total / segment.activeSubjects.first)}
  //     currentPage={(segment.activeSubjects.after + segment.activeSubjects.first) / segment.activeSubjects.first}
  //   />
  // </div>

export default ResultsContainer;
