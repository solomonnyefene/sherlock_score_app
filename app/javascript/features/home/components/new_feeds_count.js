import styles from './new_feeds_count.module'
const NewFeedCount = ({onClick, count}) => {
    return(
     <div  onClick={onClick} className={styles.main}>
        Show {count} posts
     </div>
    )
}
export default NewFeedCount;