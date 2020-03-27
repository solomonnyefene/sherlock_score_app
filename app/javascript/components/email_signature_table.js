import React from 'react';

import Table from './new_table';
import { _css } from './styling';

export default ({ data, setUser }) => {
  const columns = [
    {
      id: 'email',
      name: 'Team Member',
      render: ({ value }) => <div>{value}</div>,
      accessor: (row) => row.email,
    },
    {
      id: 'signatureContent',
      name: 'Email Signature',
      render: ({ row: { _original: user }, value }) => {
        const onClick = () => setUser(user);
        return (
          <div className="group">
            {value ? (
              <>
                <div
                  className="p-4 text-sm"
                  dangerouslySetInnerHTML={{ __html: value }}
                />
                <h1
                  className="opacity-0 group-hover:opacity-100 mt-2 cursor-pointer text-sherlockBlue"
                  onClick={onClick}
                >
                  Edit signature
                </h1>
              </>
            ) : (
              <h1
                className="cursor-pointer text-blue-600 underline"
                onClick={onClick}
              >
                Add signature
              </h1>
            )}
          </div>
        );
      },
      accessor: (row) => row.content_html,
    },
  ];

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
