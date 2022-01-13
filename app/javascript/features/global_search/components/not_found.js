import big_button from 'components/big_button';

const NotFound = ({ close }) => {
  const style = {
    position: 'relative',
    background: '#ecf0f1',
    paddingTop: '40px',
    top: '10px',
    zIndex: 100,
    width: '320px',
    textAlign: 'center',
    minHeight: '120px',
    button: {
      background: '#fff',
      padding: '10px',
      margin: '20px',
      cursor: 'pointer',
    },
  };
  return (
    <div style={style}>
      <h3>No matches found</h3>
      <div onClick={close} style={style.button}>
        Close
      </div>
    </div>
  );
};

export default NotFound;
