import React from 'react';
import styled from '@emotion/styled';

export const StoryItem = props => <StyledListItem {...props} />;

const StyledListItem = styled.li`
  :before {
    content: "${props => props.icon}";
    position: absolute;
    left: -1.5em;
    display: block;
    float: left;
  }
`;
