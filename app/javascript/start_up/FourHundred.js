import four_hundred from './../../../public/four_hundred.png';

const FourHundred = (props) => {
  return <img style={style.watson} src={four_hundred} />;
};
export default FourHundred;
const style = {
  watson: {
    position: 'relative',
    width: '100vw',
    height: '100vh',
    overflow: 'hidden',
  },
};
