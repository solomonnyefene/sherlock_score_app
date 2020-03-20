import React, { useMemo } from 'react';

import Table from './new_table';
import TextEditor from '../features/emails/components/show/content/text_editor';
import { _css } from './styling';

export default ({ data, onContentChange }) => {
  const columns = useMemo(
    () => [
      {
        id: 'email',
        name: 'Team Member',
        render: ({ value }) => <div>{value}</div>,
        accessor: row => row.email
      },
      {
        id: 'signatureContent',
        name: `Email Signature`,
        render: ({
          row: {
            _original: { id }
          }
        }) => {
          return (
            <TextEditor
              noTitle
              onChange={content => onContentChange({ id, content })}
            />
          );
        },
        accessor: row => row.signature
      }
    ],
    [onContentChange]
  );

  return (
    <Table
      getTableProps={() => ({ className: tableStyle })}
      columns={columns}
      data={data}
      pageSize={data.length}
      showPagination={false}
    />
  );
};

const tableStyle = _css`
  display: flex;
  flex: auto 1;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  border: 1px solid #dddddd;
  border-collapse: collapse;
  overflow: auto;

  div[role="gridcell"] {
    line-height: normal;
    padding: 15px 15px 15px 0;
  }

  div[role="gridcell"]:first-child {
    padding: 15px 15px 15px 20px;
  }
`;
