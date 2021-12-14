import React, { useState, useEffect } from 'react';
import imgOne from './../../../public/imgOne.png';
import imgTwo from './../../../public/imgTwo.png';

const style = {
  root: {
    color: '#2E2F30',
    textAlign: 'center',
    padding: '2rem',
    paddingTop: '5.5rem',
    height: '100vh',
  },
  row: { display: 'flex', flexDirection: 'row', margin: 'auto' },
  image_wrap: {
    width: '95%',
  },
  left_wrap: {
    width: '35%',
    paddingRight: '40px',
    image: {
      float: 'right',
    },
  },
  right_wrap: {
    width: '65%',
    textAlign: 'left',
    inner: {
      position: 'relative',
      top: '75px',
      intro_text: {
        fontSize: '1.8em',
        fontWeight: 650,
      },
      additional_text: {
        marginTop: '20px',
        fontSize: '1.4em',
      },
      lineHeight: '40px',
    },
  },
};

const FourHundred = (props) => {
  const [image, setImage] = useState(0);
  const images = [imgOne, imgTwo];

  useEffect(() => {
    const randomImg = Math.floor(Math.random() * images.length);
    setImage(randomImg);
  }, []);

  return (
    <div style={style.root}>
      <div style={style.row}>
        <div style={style.left_wrap}>
          <img
            style={{
              ...style.left_wrap.image,
              width: image === 0 ? '55%' : '50%',
            }}
            src={image === 0 ? imgOne : imgTwo}
          />
        </div>
        <div style={style.right_wrap}>
          <div style={style.right_wrap.inner}>
            <div style={style.right_wrap.inner.intro_text}>
              <h1>
                While i appreciate the visit, this is - quite unfortunately - a
              </h1>
              <h1>page that does not exist.</h1>
            </div>
            <div style={style.right_wrap.inner.additional_text}>
              <p style={style.text_paragraph}>
                We are sorry, but you seem to have wandered astray. Simply click{' '}
                <br />
                the Sherlock logo in the top navigation bar to right your
                course.
              </p>
            </div>
            <div style={style.right_wrap.inner.additional_text}>
              <p> -The Sherlock team </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default FourHundred;
