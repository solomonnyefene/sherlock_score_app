'use strict';

import React, { useEffect, useState } from 'react';

import { Company, Identity } from 'components/new_table/cells';
import { numeric } from 'util/format';
import API from '../../api';
import LoadingTable from 'components/loading/table';
import Select from 'components/km_select';
import Table from 'components/new_table';
import styles from './styles.module.scss';

const useFetch = (url) => {
  const [data, setData] = useState({ rows: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const get = async () => {
      const results = await API.get(url);
      setData(mapResults(results));
      setLoading(false);
    };
    setLoading(true);
    get();
  }, [url]);
  return { data, loading };
};

const mapResults = (results) => {
  return {
    columns: results.columns,
    rows: results.events_by_group.map(([id, result]) => ({
      id,
      name: result[0].group_name || result[0].display_name_with_group,
      email: result[0].email,
      result,
    })),
  };
};

export const BreakdownTable = ({
  scope = 'user',
  scoreId,
  segmentId,
  accountId,
}) => {
  const [lookback, setLookback] = useState(7);
  let url = `/app/scores/${scoreId}/breakdowns?lookback=${lookback}&scope=${scope}&account_id=${
    accountId ? accountId : ''
  }`;
  if (segmentId) url += `&segment_id=${segmentId}`;
  const { data, loading } = useFetch(url);

  if (loading) return <LoadingTable columns={10} rows={5} />;

  const columns = getColumns({ data: data.columns, scope });
  return (
    <Table
      columns={columns}
      data={data.rows}
      fixedColumn
      header={header({ lookback, setLookback, url })}
      minRows={1}
      pageSize={50}
      showPagination
      title="Event Breakdown"
      total={data.rows.length}
    />
  );
};

const header = ({ lookback, setLookback, url }) => () => (
  <div className={styles.headerContainer}>
    <a
      className={styles.exportButton}
      href={url.replace(/breakdowns/, 'breakdowns.csv')}
    >
      Export
    </a>
    <div className={styles.selectContainer}>
      <Select
        options={LOOKBACK_OPTIONS}
        value={lookback}
        onChange={(value) => setLookback(value.key)}
      />
    </div>
  </div>
);

const LOOKBACK_OPTIONS = [
  { name: 'Today', key: 0 },
  { name: 'Yesterday', key: 1 },
  { name: 'Last 7 days', key: 7 },
  { name: 'Last 30 days', key: 30 },
  { name: 'Ever', key: -1 },
];

const identityColumn = {
  group: {
    name: 'Account',
    render: ({ row }) => <Company value={row._original} />,
    type: 'company',
  },
  user: {
    name: 'User',
    render: ({ row }) => <Identity value={row._original} />,
    type: 'identity',
  },
};

const getColumns = ({ data = [], scope }) => {
  return [
    {
      id: 'name',
      accessor: 'name',
      fixed: true,
      group: 'sherlock',
      show: true,
      minWidth: 320,
      maxWidth: 400,
      ...identityColumn[scope],
    },

    ...data.map((event) => ({
      id: event,
      accessor: (row) => {
        const matchingEvent = row.result.find(
          (groupEvent) => groupEvent.name === event
        );
        return matchingEvent ? matchingEvent.count : 0;
      },
      group: 'sherlock',
      name: event,
      render: ({ row }) => numeric(row[event]),
      show: true,
      type: 'number',
      width: event.length * 10,
    })),
  ];
};
