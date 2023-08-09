const NewFeedCount = ({onClick, count}) => {
    return(
     <div 
       onClick={onClick}
       css={{
        width:'130px',
        padding:'8px',
        margin:'auto',
        color:'0000',
        cursor:'pointer',
        border:'2px solid #ecf0f1',
        textAlign:'center',
        background:'#ecf0f1',
        borderRadius:'8px'
     }}>
        <b>+ {count} new feeds</b>
     </div>
    )
}
export default NewFeedCount;