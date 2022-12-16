import React, { Suspense } from 'react';
import Table from 'components/new_table';
import Avatar from 'components/avatar';
import { SegmentLogoSmall } from '../../assets/segment';
import SlackLogo from '../../assets/slack';
import HubspotLogo from '../../assets/hubspot';
import IntercomLogo from '../../assets/intercom';
import WebhookLogo from '../../assets/webhook';
import api from 'api';
import MaterialIcon from 'material-icons-react';
import EmptyState from 'components/empty_state';
import sherlockIcon from '../../../../../assets/images/yellow_circle_bug';
import Paginator from 'components/new_table/components/paginator';

import { Section, SectionTitle } from 'features/actions/components/show/step';

const Loading = () => (
  <Section>
    <SectionTitle>Loading Action Insights...</SectionTitle>
  </Section>
);

const logos = {
  slack: <SlackLogo />,
  segment: <SegmentLogoSmall />,
  intercom: <IntercomLogo />,
  hubspot: <HubspotLogo />,
  webhook: <WebhookLogo />,
};

const getAvarta = (scope, row) => {
  let value = row.original.email;
  if (scope === 'account') {
    value = row.original.account_name;
  }

  const email =
    scope === 'user'
      ? value
      : value
      ? `@${value.toLowerCase().replace(/ /g, ' ')}.com`
      : null;
  return email;
};

const Insights = (action) => {
  const [page, setPage] = React.useState(1);
  const [insights, setInsights] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [total, setTotal] = React.useState(0);
  const scope = action.action.alert.scope;
  const fetchInsight = (page) =>
    api.get(`/app/insights/${action.action.alert.id}?page=${page || 1}`);

  const perPage = 20;
  const pages = Math.floor(total / perPage);

  const DATA = (page) => {
    const promise = Promise.resolve(fetchInsight(page));
    promise.then((insights) => {
      console.log('THIS IS TOTAL', insights?.summary?.total_insights);
      setInsights(insights.results);
      setLoading(false);
      setPage(page);
      page === 1 && setTotal(insights?.summary?.total_insights);
    });
  };

  React.useEffect(() => {
    setLoading(true);
    DATA(1);
  }, []);

  const pageChange = (newPage) => {
    const pages = Math.ceil(total / perPage);
    if (newPage > pages) {
      return null;
    }
    setLoading(true);
    const promise = Promise.resolve(fetchInsight(newPage));
    promise.then((insights) => {
      setInsights(insights.results);
      setLoading(false);
      setLoading(false);
      setPage(newPage);
      newPage === 1 && setTotal(insights?.summary?.total_insights);
    });
  };
  const COLUMNS = [
    {
      id: 'email',
      name: scope === 'user' ? 'User' : 'Account',
      width: scope === 'user' ? 350 : 400,
      accessor: (row) => row.user,
      show: true,
      render: (row) => (
        <>
          <div style={{ display: 'inline-block', verticalAlign: 'middle' }}>
            <Avatar email={getAvarta(scope, row)} />
          </div>
          <span>
            &nbsp;
            {scope === 'user' ? row.original.email : row.original.account_name}
          </span>
        </>
      ),
    },
    scope === 'user' && {
      id: 'account_name',
      name: 'Account',
      width: 230,
      accessor: (row) => row.account,
      fixed: true,
      render: (row) => (
        <>
          <span style={{ color: '#000', verticalAlign: 'middle' }}>
            {row.original.account_name}
          </span>
        </>
      ),
    },
    {
      id: 'triggered_at',
      name: 'Triggered',
      width: scope === 'user' ? 310 : 400,
      accessor: (row) => row.triggered_at,
      fixed: true,
      render: (row) => <>{row.original.triggered_at}</>,
    },
    {
      id: 'connection',
      name: 'Connection',
      width: 340,
      accessor: (row) => row.connection,
      render: (row) => (
        <>
          <div
            style={{
              width: '22px',
              display: 'inline-block',
              verticalAlign: 'middle',
              marginRight: '20px',
            }}
          >
            {logos[`${row.original.connection}`]}
          </div>
          <span>{row.original.connection}</span>
        </>
      ),
    },
    {
      id: 'status',
      name: 'Success',
      width: 150,
      accessor: (row) => row.status,
      render: (row) => (
        <>
          {row.original.status === 'succeeded' ? (
            <MaterialIcon icon="check_box" size={20} color="#5ec29f" />
          ) : (
            <MaterialIcon icon="close" size={20} color="red" />
          )}
        </>
      ),
    },
  ];

  if (loading) {
    return <Loading />;
  }

  if (insights.length === 0) {
    return (
      <EmptyState
        headline="This action has no insights"
        description="No insights found"
      />
    );
  }

  console.log('INSIGHTS', insights);
  return (
    <>
      <Table
        fixedColumn
        data={insights || []}
        columns={COLUMNS}
        showPagination={false}
      />
      <Paginator
        total={total}
        perPage={perPage}
        pages={Math.ceil(total / perPage)}
        pageSize={perPage}
        page={page}
        currentPage={page}
        onPageChangeAsync={pageChange}
      />
    </>
  );
};

export default React.memo(Insights);
