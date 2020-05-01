import React from 'react';
import { Link as Url } from 'react-router-dom';
import { css } from 'components/styling';

const Card = ({
  emoji,
  title,
  text,
  linkLabel,
  link,
  disabled,
  secondary,
  href,
  ...props
}) => (
  <Container disabled={disabled} secondary={secondary} {...props}>
    <EmojiContainer>{emoji}</EmojiContainer>
    <Title>{title}</Title>
    <Text>{text}</Text>
    <Link
      Component={href ? 'a' : Url}
      href={href}
      to={link}
      disabled={disabled}
    >
      {linkLabel}
    </Link>
  </Container>
);

const Container = props => (
  <div
    css={css`
      display: flex;
      position: relative;
      flex-direction: column;
      ${!props.secondary ? 'box-shadow: 0 4px 3px -3px #acacac;' : ''}
      border: 1px ${props.secondary ? 'dashed' : 'solid'} #dcdcdc;
      background-color: #ffffff;
      padding: 2rem;
      width: 350px;
      align-items: flex-start;
      opacity: ${props.disabled ? '0.7' : '1'};

      ${props.disabled ? 'filter: grayscale(40%);' : ''} :before {
        ${props.disabled ? "content: '';" : ''}
        position: absolute;
        top: 0;
        left: 0;
        z-index: 999;
        width: 100%;
        height: 100%;
        background-color: #acacac;
        opacity: 0.15;
        pointer-events: none;
      }
    `}
    {...props}
  />
);

const EmojiContainer = props => (
  <span
    css={{
      fontSize: '40px'
    }}
    {...props}
  />
);

const Title = props => (
  <span
    css={{
      fontSize: '18px',
      fontWeight: 'bold',
      margin: '20px 0 10px'
    }}
    {...props}
  />
);

const Text = props => (
  <p
    css={{
      fontSize: '14px',
      marginBottom: '20px',
      lineHeight: '1.5rem',
    }}
    {...props}
  />
);

const Link = ({ Component = Url, ...props }) => (
  <Component
    css={css`
      margin-top: auto;
      font-size: 14px;
      font-weight: bold;
      ${!props.disabled ? 'cursor: pointer;' : 'cursor: not-allowed;'}
      color: ${props.disabled ? '#4d556a' : '#053170'};
    `}
    {...props}
  />
);

export default Card;
