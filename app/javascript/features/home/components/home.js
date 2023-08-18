import React, { useState, Suspense, useEffect} from 'react';
import api from 'api';
import moment from 'moment';
import Divider from './divider';
import {isEmpty, isObject} from 'lodash';
import Filters from './filters/index';
import styles from './home.module.scss';
import Notice from 'components/core/notice';
import formattedFeeds from './formatted_feeds'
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
const ACCOUNT = 'group';

const Home = ({ name, scoreId, product}) => {
  let [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [error, setError] = useState(null);
  const [newFeed, setNewFeed] = useState([])
  const [hasMore, setHasMore] = useState(true);
  const [scope, setScope] = useState(ACCOUNT);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState([]);
  const [channel_name, setChannelName] = useState(null);
<<<<<<< HEAD

  useEffect(() => {
      fetchData(scope, channel_name);
=======
  const [channel_type, setChannelType] = useState(null);


  useEffect(() => {
      fetchData();
>>>>>>> 7b34c7a64b988b217dd3a41093ba17fd47cd4754
      fetchFilters();
  }, []);

  const fetchFilters = async () => {
    try{
      const response = await api.get(`/app/products/${product.id}/home_feed/filters?&scope=${scope}`);
      setFilters(response)
    }
    catch(error){
      console.log(error);
    }
  }


<<<<<<< HEAD

  const fetchData = async (scope, channel_name, channel_type) => {
=======
  const fetchData = async (channel_name, channel_type) => {
>>>>>>> 7b34c7a64b988b217dd3a41093ba17fd47cd4754
    try {
      setIsLoading(true);
      const response = await api.get(
        `/app/products/${product.id}/home_feed?&scope=${scope}&channel_name=${channel_name}&page=${page}&size=${PAGE_SIZE}&channel_type=${channel_type}`,
      );
<<<<<<< HEAD
      if (response.length > 0) {  
=======
      if (response.length > 0) {   
>>>>>>> 7b34c7a64b988b217dd3a41093ba17fd47cd4754
        setData([ ...data, ...response]);
        setPage(page + 1);
        setIsLoading(false);
        setHasMore(true)
      }
      else {
        setHasMore(false);
        setIsLoading(false);
      }
    }
     catch (error) {
      setIsLoading(false);
      setError(error);
    }
  };

  const handleScopeChange = async (scope) => {
    setData([]);
    setScope(scope);
    setPage(1)
    fetchData(scope, null, null);
    setIsLoading(true);
  };

  const handleFilter = ({channel_name, channel_type}) => {
    setChannelName(channel_name);
    setData([]);
    setPage(1);
    fetchData(scope, channel_name, channel_type);
  };

  const getHeaderActions = () => {
    return [
      <GlobalSearch key="dashboard-global-search" product={product} />,
      <ConfigureProfileButton />,
    ];
  };

  const onReceivedFeeds = (response) => {
    const {message} = response;
    setNewFeed([message, ...newFeed])
  };

  const pushNewFeed = () => {
    setData([...newFeed, ...data]);
    setNewFeed([]);
  }

  const getLabel = (timestamp) => {
    if(timestamp){
      const start = moment().format("YYYY-MM-DD");
      const end = moment(timestamp * 1000).format('YYYY-MM-DD')
      const days = moment(start).diff(moment(end), 'days')   
      if(days === 0){return 'Today'};
      if(days === 1){return 'Yesterday'};
      if(days > 1 ){return moment(timestamp * 1000).format('dddd, MMM DD')};
    }else{
      return 'Invalid date'
    }
   
  }

<<<<<<< HEAD
  const renderHeader = (scope) => {
=======
  const renderHeader = () => {
>>>>>>> 7b34c7a64b988b217dd3a41093ba17fd47cd4754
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
        <div css={{position:'relative', right:107}}>
         <GroupButton
            onClick={(value) => handleScopeChange(value)}
            value={scope}
            buttons={[
              { title: 'Accounts', value: ACCOUNT },
              { title: 'Users', value: USER },
            ]}
        />
        </div>
      </div>
    );
  };
  const _data = Object.values(formattedFeeds(data));
  return (
    <>
      <PageHeader
        actions={getHeaderActions()}
        scoreId={scoreId}
        showNavigation
        title={<PageTitle value={`${name} profile`} />}
      />
      <div className={styles.container}>
        {renderHeader(scope)}
          <div>
            <ActionCable
              channel="HomeFeedChannel"
              onReceived={onReceivedFeeds}
            />       
            <div style={{ display: 'flex' }}>
              <div style={notificationsStyle}>
                <InfiniteScroll
                  dataLength={data.length}
                  next={() => fetchData()}
                  hasMore={hasMore}
                  loader={isLoading && <p style={loadingStyle}>Loading...</p>}
                  endMessage={<p style={loadingStyle}>No more data to show</p>}>
                  <>
                   
                    { _data.map((feeds) => {
                         return (
                          <div css={{marginBottom:'30px'}}>
                           <Divider label={getLabel(feeds[0].timestamp)} />
                            {!isEmpty(newFeed)  && getLabel(feeds[0].timestamp) === 'Today' &&
                             <NewFeedsCount 
                               count={newFeed.length} 
                               onClick={pushNewFeed}
                              />
                            }
                            <div css={{margTop:'30px'}}>
                              {feeds.map((feed) => {
                                return  <NotificationCard data={feed} scope={scope} key={feed.timestamp} scoreId={scoreId}/>
                                })
                              }
                            </div>
                          </div>  
                         )
                      })
                    }
                  </>
                </InfiniteScroll>
              </div>
              <div style={filtersStyle}>
                <div className={styles.filtersContainer}>
                  <Suspense fallback="Loading filters...">
                    <Filters
                      scope={scope}
                      active={channel_name && channel_name}
                      filters={filters}
                      onFilter={(values) => handleFilter(values)}
                      handleScopeChange={handleScopeChange}
                    />
                  </Suspense>
                </div>
              </div>
            </div>
          </div>
      </div>
    </>
  );
};

export default React.memo(Home);
const notificationsStyle = {
  height: 'inherit',
  width: '940px',
  overflow: 'hidden',
};
const filtersStyle = {
  width: '300px',
};

const loadingStyle = {
  padding: '20px',
  background: '#fff',
  textAlign: 'center',
  fontWeight: '600',
};
