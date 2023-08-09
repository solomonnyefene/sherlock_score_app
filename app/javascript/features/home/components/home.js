import React, { useState, useEffect, useRef } from 'react';
import api from 'api';
import moment from 'moment';
import Divider from './divider';
import { isEmpty} from 'lodash';
import Filters from './filters/index';
import styles from './home.module.scss';
import Notice from 'components/core/notice';
import NewFeedsCount from  './new_feeds_count'
import PageTitle from 'components/page_title';
import Subheading from 'components/subheading';
import PageHeader from 'components/page_header';
import GroupButton from 'components/group_button';
import NotificationCard from './notification/index';
import { ActionCable } from 'react-actioncable-provider';
import InfiniteScroll from 'react-infinite-scroll-component';
import GlobalSearch from 'features/global_search/containers/index';
import { ConfigureProfileButton } from 'components/configure_profile_button';

const USER = 'user';
const PAGE_SIZE = 20;
const ACCOUNT = 'account';

const Home = ({ name, scoreId, product, ...props }) => {
  const [skip, setSkip] = useState(0);
  let [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [newFeed, setNewFeed] = useState([])
  const [hasMore, setHasMore] = useState(true);
  const [scope, setScope] = useState(ACCOUNT);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState('everything');

  const todaysFeed = data.filter((item) => {
    return moment(item.timestamp).isSame(moment());
  });

  const yesterdaysFeed = data.filter((item) => {
    return moment(item.timestamp).isSame(moment());
  });

  useEffect(() => {
    if (isEmpty(data)) {
      fetchData();
    }
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(
        `/app/products/${product.id}/home_feed?&scope=${scope}&filter=${filter}&page=${page}&size=${PAGE_SIZE}`
      );
      if (response.length > 0) {
        setData([...response, ...data]);
        setSkip(skip + PAGE_SIZE);
        setPage(page + 1);
        setIsLoading(false);
      } else {
        setHasMore(false);
        setIsLoading(false);
      }
    } catch (error) {
      setIsLoading(false);
      setError(error);
    }
  };

  const handleScopeChange = async (_scope) => {
    setScope(_scope);
    setData([]);
    setIsLoading(true);
    fetchData();
  };

  const handleFilter = (value) => {
    setFilter(value);
    setData([]);
    fetchData();
  };

  const getHeaderActions = () => {
    return [
      <GlobalSearch key="dashboard-global-search" product={product} />,
      <ConfigureProfileButton />,
    ];
  };

  const handleReceivedFeeds = (response) => {
    const {message} = response;
    // setData([message, ...this.state.data]);
    setNewFeed([message, ...newFeed])
  };

  const pushNew = () => {
    console.log('NEW FEED PUSH')
    setData(newFeed);
    setNewFeed([]);
  }

  const renderHeader = () => {
    return (
      <div
        css={{
          alignItems: 'center',
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: 30,
        }}
      >
        <Subheading>What's happening</Subheading>
        <GroupButton
          onClick={(scope) => handleScopeChange(scope)}
          value={scope}
          buttons={[
            { title: 'Accounts', value: ACCOUNT },
            { title: 'Users', value: USER },
          ]}
        />
      </div>
    );
  };

  console.log('NEW FEED', newFeed)
  return (
    <>
      <PageHeader
        actions={getHeaderActions()}
        scoreId={scoreId}
        showNavigation
        title={<PageTitle value={`${name} profile`} />}
      />

      <div className={styles.container}>
        {renderHeader()}
        <div>
          <div>
            <ActionCable
              channel="HomeFeedChannel"
              onReceived={handleReceivedFeeds}
            />
            {!isEmpty(newFeed) &&
              <NewFeedsCount 
               count={newFeed.length} 
               onClick={pushNew}
             />
            }
            <div style={{ display: 'flex' }}>
              <div style={notificationsStyle}>
                <InfiniteScroll
                  dataLength={data.length}
                  next={() => fetchData()}
                  hasMore={true}
                  loader={isLoading && <p style={loadingStyle}>Loading...</p>}
                  endMessage={<p style={loadingStyle}>No more data to show</p>}
                >
                  <>
                    {!isLoading && <Divider label="Today" />}
                    {data.slice(0, 4).map((item) => {
                      return (
                        <>
                         <NotificationCard 
                          data={item} 
                          key={item.time_stamp}
                          />
                        </>
                      );
                    })}

                    <div style={yesterday}>
                      {!isLoading && <Divider label="Yesterday" />}
                      {data.map((item) => {
                        return (
                          <>
                            <NotificationCard data={item} key={item.time_stamp}
                            />
                          </>
                        );
                      })}
                    </div>  
                  </>
                </InfiniteScroll>
              </div>
              <div style={filtersStyle}>
                <div className={styles.filtersContainer}>
                  <Filters
                    scope={scope}
                    active={filter}
                    setFilter={(value) => handleFilter(value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* {error && <p>Error: {error.message}</p>} */}
      </div>
    </>
  );
};

export default React.memo(Home);

const notificationsStyle = {
  height: 'inherit',
  width: '1086px',
  overflow: 'hidden',
};
const filtersStyle = {
  width: '200px',
};
const filters = {
  position: 'relative',
  top: '0px',
};
const loadingStyle = {
  padding: '20px',
  background: '#fff',
  textAlign: 'center',
  fontWeight: '600',
};
const wrapperStyle = {
  margin: '40px 0px 20px 0px',
};
const yesterday = {
  marginTop: '30px',
};
