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
import moment from 'moment';
import { isEmpty } from 'lodash';
import InfiniteScroll from 'react-infinite-scroll-component';

const ACCOUNT = 'account';
const USER = 'user';

const Home = ({name, scoreId, product, ...props}) => {
  const[scope, setScope] = React.useState(ACCOUNT);
  const [filter, setFilter] = React.useState('everything');

  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);

  // const todaysFeed = _data.filter((item) => {
  //   return moment(item.timestamp).isSame(moment())
  // })

  // const yesterdaysFeed = _data.filter((item) => {
  //   return moment(item.timestamp).isSame(moment())
  // })

  const _temporal_data  =  data.map((d) => {
    if(d.naration.endsWith("increased by")){
      d.alert_type = "score_change_increase"
    }
    if(d.naration.endsWith("decresed by")){
      d.alert_type = "score_change_decrease"
    }else{
      d.alert_type = 'action'
    }
    return d;
  })

  useEffect(() => {
    isEmpty(data) && fetchData();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isLoading]);

  const handleScroll = () => {
    if (window.innerHeight + document.documentElement.scrollTop !== document.documentElement.offsetHeight || isLoading) {
      return;
    }
    fetchData();
  };

  const fetchData = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/app/products/${product.id}/home_feed?&scope=${scope}&filter=${filter}`);
      const _data = await response.json();
  
      setData(prevData => [...prevData, ..._data]);
      setPage(prevPage => prevPage + 1);
    } catch (error) {
      setError(error);
    } finally {
      setIsLoading(false);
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

     <div   style={{minHeight: '500px', overflow:'hidden'}}>
     <InfiniteScroll
      dataLength={data.length}
      next={()=>fetchData()}
      hasMore={true}
      loader={<p>Loading...</p>}
      // scrollableTarget="scrollableDiv"
      endMessage={<p>No more data to load.</p>}
    >
          <div className={styles.notificationsContainer}>
          <div className={styles.section}>
            <Divider label="Today" />

            <div className='mt-10'>
              {
                _temporal_data .map((item) => {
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
            <Divider label="Yesterday" />
            <div className='mt-10'>
              {
                _temporal_data .map((item) => {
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

export default Home;

