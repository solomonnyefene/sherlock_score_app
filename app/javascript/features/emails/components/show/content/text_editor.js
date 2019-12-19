import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Editor,
  EditorState,
  RichUtils,
  getDefaultKeyBinding,
  CompositeDecorator,
  Modifier
} from 'draft-js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faListOl,
  faBold,
  faItalic,
  faListUl,
  faUnderline
} from '@fortawesome/pro-light-svg-icons';
import { faLink } from '@fortawesome/pro-regular-svg-icons';
import 'draft-js/dist/Draft.css';

import { _css, cx } from 'components/styling';
import LinkInput from './link_input';
import DataButton from './data_dropdown';
const footerControls = [
  {
    icon: faBold,
    type: 'inline',
    style: 'BOLD'
  },
  {
    icon: faUnderline,
    type: 'inline',
    style: 'UNDERLINE'
  },
  {
    icon: faItalic,
    type: 'inline',
    style: 'ITALIC'
  },
  {
    icon: faLink,
    type: 'inline',
    style: 'LINK'
  },
  {
    icon: faListUl,
    type: 'block',
    style: 'unordered-list-item'
  },
  {
    icon: faListOl,
    type: 'block',
    style: 'ordered-list-item'
  }
];

const findLinkEntities = (contentBlock, callback, contentState) => {
  contentBlock.findEntityRanges(character => {
    const entityKey = character.getEntity();
    return (
      entityKey !== null &&
      contentState.getEntity(entityKey).getType() === 'LINK'
    );
  }, callback);
};

const findDataEntities = (contentBlock, callback, contentState) => {
  contentBlock.findEntityRanges(character => {
    const entityKey = character.getEntity();
    return (
      entityKey !== null &&
      contentState.getEntity(entityKey).getType() === 'EMAIL-DATA'
    );
  }, callback);
};

const TextEditor = ({ placeholder, hasData, dataOptions, noTitle }) => {
  const [title, setTitle] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const [editorState, setEditorState] = useState(
    EditorState.createEmpty(
      new CompositeDecorator([
        {
          strategy: findLinkEntities,
          component: Link
        },
        {
          strategy: findDataEntities,
          component: EmailData
        }
      ])
    )
  );

  const getLinkKey = (linkKey, contentState) => {
    if (linkKey) {
      const linkInstance = contentState.getEntity(linkKey);
      return linkInstance.getData().url;
    }

    return '';
  };

  const handleKeyCommand = (command, editorState) => {
    const newState = RichUtils.handleKeyCommand(editorState, command);
    if (newState) {
      setEditorState(newState);
      return true;
    }
    return false;
  };

  const onChangeInlineStyle = style => {
    setEditorState(RichUtils.toggleInlineStyle(editorState, style));
  };

  const onChangeBlockStyle = style => {
    setEditorState(RichUtils.toggleBlockType(editorState, style));
  };

  const onChangeLink = () => {
    const selection = editorState.getSelection();
    if (!selection.isCollapsed()) {
      const contentState = editorState.getCurrentContent();
      const startKey = editorState.getSelection().getStartKey();
      const startOffset = editorState.getSelection().getStartOffset();
      const blockWithLinkAtBeginning = contentState.getBlockForKey(startKey);
      const linkKey = blockWithLinkAtBeginning.getEntityAt(startOffset);
      const url = getLinkKey(linkKey, contentState);

      setUrlValue(url);
      return setShowUrlInput(!showUrlInput);
    }
    setShowUrlInput(false);
  };

  const createEmailData = value => {
    const selection = editorState.getSelection();
    const contentState = editorState.getCurrentContent();
    const contentStateWithEntity = contentState.createEntity(
      'EMAIL-DATA',
      'IMMUTABLE'
    );
    const entityKey = contentStateWithEntity.getLastCreatedEntityKey();

    let nextEditorState = EditorState.createEmpty();
    if (selection.isCollapsed()) {
      const nextContentState = Modifier.insertText(
        contentStateWithEntity,
        selection,
        value,
        null,
        entityKey
      );

      nextEditorState = EditorState.push(
        editorState,
        nextContentState,
        'insert-characters'
      );
    }

    setEditorState(nextEditorState);
  };

  const confirmLink = value => {
    const contentState = editorState.getCurrentContent();
    const contentStateWithEntity = contentState.createEntity(
      'LINK',
      'MUTABLE',
      { url: value }
    );
    const entityKey = contentStateWithEntity.getLastCreatedEntityKey();
    const newEditorState = EditorState.set(editorState, {
      currentContent: contentStateWithEntity
    });

    setEditorState(
      RichUtils.toggleLink(
        newEditorState,
        newEditorState.getSelection(),
        entityKey
      )
    );
    setShowUrlInput(false);
    setUrlValue('');
  };

  const mapKeyToEditorCommand = e => {
    if (e.keyCode === 9) {
      const newEditorState = RichUtils.onTab(e, editorState, 4);
      if (newEditorState !== editorState) {
        setEditorState(newEditorState);
      }
      return;
    }

    return getDefaultKeyBinding(e);
  };

  const renderInlineController = ({ icon, style, index }) => {
    const currentStyle = editorState.getCurrentInlineStyle();

    if (style === 'LINK') {
      return (
        <LinkContainer key={`${style}-${index}`}>
          <FontAwesomeIcon
            className={cx(controller, {
              [controller_active]: currentStyle.has(style)
            })}
            icon={icon}
            onClick={() => onChangeLink()}
          />
          {showUrlInput && (
            <LinkInput value={urlValue} onClickApply={confirmLink} />
          )}
        </LinkContainer>
      );
    }

    return (
      <FontAwesomeIcon
        className={cx(controller, {
          [controller_active]: currentStyle.has(style)
        })}
        icon={icon}
        onClick={() => onChangeInlineStyle(style)}
        key={`${style}-${index}`}
      />
    );
  };

  const renderBlockController = ({ icon, style, index }) => {
    const selection = editorState.getSelection();
    const blockType = editorState
      .getCurrentContent()
      .getBlockForKey(selection.getStartKey())
      .getType();

    return (
      <FontAwesomeIcon
        className={cx(controller, { [controller_active]: style === blockType })}
        icon={icon}
        onClick={() => onChangeBlockStyle(style)}
        key={`${style}-${index}`}
      />
    );
  };

  return (
    <Container>
      {!noTitle && (
        <Header>
          <Input
            value={title}
            placeholder={placeholder}
            onChange={e => setTitle(e.target.value)}
          />
        </Header>
      )}
      <Body>
        <Editor
          editorState={editorState}
          onChange={setEditorState}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={mapKeyToEditorCommand}
        />
      </Body>
      <Footer>
        {footerControls.map(({ icon, type, style }, index) =>
          type === 'inline'
            ? renderInlineController({ icon, style, index })
            : renderBlockController({ icon, style, index })
        )}
        {hasData && (
          <DataButton
            label="Data"
            options={dataOptions}
            onClick={createEmailData}
          />
        )}
      </Footer>
    </Container>
  );
};

TextEditor.propTypes = {
  placeholder: PropTypes.string.isRequired,
  hasData: PropTypes.bool,
  dataOptions: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.number,
      label: PropTypes.string
    })
  ),
  noTitle: PropTypes.bool
};

TextEditor.defaultProps = {
  hasData: false,
  noTitle: false
};

const Container = props => (
  <div
    css={{
      border: '1px solid #dddddd'
    }}
    {...props}
  />
);

const Header = props => (
  <div
    css={{
      borderBottom: '1px',
      borderStyle: 'solid',
      borderColor: '#dddddd',
      padding: '20px'
    }}
    {...props}
  />
);

const Input = props => (
  <input
    css={{
      border: 0
    }}
    {...props}
  />
);

const Body = props => (
  <div
    css={{
      padding: '20px',
      minHeight: '200px'
    }}
    {...props}
  />
);

const Footer = props => (
  <div
    css={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      borderTop: '1px',
      borderStyle: 'solid',
      borderColor: '#dddddd',
      padding: '10px'
    }}
    {...props}
  />
);

const LinkContainer = props => (
  <div
    css={{
      position: 'relative'
    }}
    {...props}
  />
);

const Link = ({ contentState, entityKey, ...other }) => {
  const { url } = contentState.getEntity(entityKey).getData();

  return (
    <a
      href={url}
      css={{
        color: '#3b5998',
        textDecoration: 'underline'
      }}
      {...other}
    />
  );
};

const EmailData = ({ contentState, entityKey, ...other }) => {
  return (
    <span
      css={{
        border: '1px solid #dddddd',
        borderRadius: '5%',
        padding: '1.5px 2.5px',
        backgroundColor: '#f4f4f4',
        fontSize: '14px'
      }}
      {...other}
    />
  );
};

const controller = _css`
  cursor: pointer;
  margin: 0 5px;
  padding: 10px;

  &:hover {
    background-color: #d4d4d4
  }
`;

const controller_active = _css`
  background-color: #d4d4d4
`;

export default TextEditor;
