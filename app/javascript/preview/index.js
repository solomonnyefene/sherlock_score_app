import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import TableWithQuery from 'views/query_boxes/table_with_query';
import IdentityResult from 'components/table/cells/identity';
import EditFilterView from 'views/filters/edit';
import queryMount from 'query/mount';
import { runQuery } from 'query/component_interface';

const QUERY = 'segment';
const QUERY_TYPE = 'people_search';
const COLUMN_DESCRIPTORS = [
  {
    field: 'identity',
    label: 'Identity',
    render: ({ identity, __kmid, columns: [email] }) => {
      return <IdentityResult cellData={{ email, id: __kmid }} />
    }
  }
];

class Preview extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    filter: PropTypes.object.isRequired
  };

  componentWillMount () {
    const { product } = this.props;

    queryMount(QUERY, QUERY_TYPE, product);
  }

  componentDidMount () {
    const { filter } = this.props;

    runQuery(QUERY, {
      params: {
        type: 'group',
        filter: filter.toJSON(),
        calculations: [
          {
            type: 'last_value_in_range',
            subject: {
              type: 'property',
              property: 'email',
              date_range: {
                type: 'preset',
                preset: 'ever'
              }
            }
          }
        ]
      }
    });
  }

  render () {
    const { filter } = this.props;

    return (
      <div>
        <EditFilterView filter={filter} editable={false} />
        <TableWithQuery
          name="segment"
          columnDescriptors={COLUMN_DESCRIPTORS}
        />
      </div>
    );
  }
}

export default Preview;
