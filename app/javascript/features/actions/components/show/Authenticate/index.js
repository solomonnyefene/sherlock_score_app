import React from 'react'
import {
  Step,
  StepBox,
  StepBoxHeader,
  StepFlow,
  StepFlowSwitch
} from 'features/actions/components/show/step'
import Body from 'components/body'
import AccessWarning from 'components/access_warning'
import Button from 'components/button_with_icon'
import Title from 'components/title'
import { Link } from 'react-router-dom'
import theme from 'theme'

const Authenticate = ({
  done,
  isEdit,
  stepNumber,
  connection,
  connectionKey,
  requiredScope,
  actionToSave
}) => {
  const token = document
    .querySelector('[name=csrf-token]')
    .getAttribute('content');
  const actionState = window.btoa(JSON.stringify(actionToSave))
  const url = `/destinations/auth/${connectionKey}?action=${actionState}`;
  return (
    <StepBox>
      <StepBoxHeader
        title={`Re-authenticate ${connection}`}
        number={stepNumber}
        done={done}
        isEdit={isEdit} />
      <EmptyContainer>
        <Title>
          You will need to re-auth your {connection} connection to use this action.
      </Title>
        <Body
          css={{
            margin: '.5rem 0 1.5rem',
          }}
        >
          Click the button below to add the <code>{requiredScope}</code> permission
      </Body>
        <form action={url} method="post">
          <input name="authenticity_token" type="hidden" value={token} />
          <Button variant="primary">
            Re-authenticate
</Button>
        </form>
      </EmptyContainer>
    </StepBox>
  )
}
const EmptyContainer = (props) => (
  <div
    css={{
      alignItems: 'center',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      backgroundColor: `${theme.colors.contentBackground}`,
      boxShadow: `0 4px 3px -3px ${theme.colors.lightText}`,
      padding: '3.3rem 1.5rem',
    }}
    {...props}
  />
);

export default Authenticate
