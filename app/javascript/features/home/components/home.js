import React, {useState, useEffect, useRef } from 'react';
import GlobalSearch from 'features/global_search/containers/index';
import PageHeader from 'components/page_header';
import PageTitle from 'components/page_title';
import styles from 'features/home/components/home.module.scss';
import { ConfigureProfileButton } from 'components/configure_profile_button';
import Subheading from 'components/subheading';
import GroupButton from 'components/group_button';
import NotificationCard from './notification/index';
import Filters from './filters/index';
import Divider from './divider';
import api from 'api'
import InfiniteScroll from 'react-infinite-scroll-component';
import { isEmpty } from 'lodash';

const ACCOUNT = 'account';
const USER = 'user';
const PAGE_SIZE = 20

const Home = ({name, scoreId, product, ...props}) => {
  const[scope, setScope] = React.useState(ACCOUNT);
  const [filter, setFilter] = React.useState('everything');

  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // const todaysFeed = _data.filter((item) => {
  //   return moment(item.timestamp).isSame(moment())
  // })

  // const yesterdaysFeed = _data.filter((item) => {
  //   return moment(item.timestamp).isSame(moment())
  // })


  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true)
    const response = await api.get(
      `/app/products/${product.id}/home_feed?&scope=${scope}&filter=${filter}&page=${page}&offset=${skip}`
    );
    if (response.length > 0) {
      setData(data.concat(response));
      setSkip(skip +  PAGE_SIZE);
      setPage(page + 1)
      setIsLoading(false)
    } else {
      setHasMore(false);
      setIsLoading(false)
    }
  };

  const handleScopeChange = async (_scope) => {
    setScope(_scope);
    setData([]);
    setIsLoading(true)
    fetchData();
  };

  const handleFilter = (value) => {
     setFilter(value);
     setData([])
     fetchData()
  }

  const getHeaderActions = () => {
    return [
      <GlobalSearch key="dashboard-global-search" product={product} />,
      <ConfigureProfileButton />
    ];
  };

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
          onClick={(scope)=>handleScopeChange(scope)}
          value={scope}
          buttons={[
            { title: 'Accounts', value: ACCOUNT },
            { title: 'Users', value: USER },
          ]}
        />
      </div>
    );
  };

  return(
    <>
    <PageHeader
      actions={getHeaderActions()}
      scoreId={scoreId}
      showNavigation
      title={<PageTitle value={`${name} profile`} />}
    />
    <div className={styles.container}>
     {renderHeader()}

     <div style={{minHeight: '500px', overflow:'hidden'}}>
     <InfiniteScroll
      dataLength={data.length}
      next={()=>fetchData()}
      loader={<p>Loading...</p>}
      hasMore={hasMore}
      // scrollableTarget="scrollableDiv"
      endMessage={<p>No more data to load.</p>}
    >
          <div className={styles.notificationsContainer}>
          <div className={styles.section}>
            <Divider label={isLoading && isEmpty(data)? 'Loading ...': 'Today'} />
            <div className='mt-10'>
              {
                data.map((item) => {
                  return <>
                    <NotificationCard
                    data={item} 
                    key={item.time_stamp}/>
                  </>
                })
              }
            </div>
          </div>

          <div className={styles.section}>
          <Divider label={isLoading && isEmpty(data)? 'Loading ...':'Yesterday'} />
            <div className='mt-10'>
              {
                data.map((item) => {
                  return <>
                  <NotificationCard
                    data={item} 
                    key={item.time_stamp}/>
                  </>
                })
              }
            </div>
          </div>
          </div>
          <div className={styles.filtersContainer}>
            <Filters 
              scope={scope}
              active={filter}
              setFilter={(value)=>handleFilter(value)}
            />
          </div>
      </InfiniteScroll>
    </div>
     {error && <p>Error: {error.message}</p>}
    </div>
  </>
  )
}

export default React.memo(Home);

