import React, { useState, memo } from 'react';
import 'draft-js/dist/Draft.css';
import DataButton from './data_dropdown';
import LinkInput from './link_input';
import PropTypes from 'prop-types';
import {
  CompositeDecorator,
  Editor,
  EditorState,
  Modifier,
  RichUtils,
  convertToRaw,
  getDefaultKeyBinding,
} from 'draft-js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { _css, cx } from 'components/styling';

// The order of this array is significant. The icons are rendered
// in this order.
const controls = [
  { icon: 'bold', style: 'BOLD', type: 'inline' },
  { icon: 'italic', style: 'ITALIC', type: 'inline' },
  { icon: 'underline', style: 'UNDERLINE', type: 'inline' },
  { icon: 'link', style: 'LINK', type: 'inline' },
  { icon: 'list-ol', style: 'ordered-list-item', type: 'block' },
  { icon: 'list-ul', style: 'unordered-list-item', type: 'block' },
];

const findLinkEntities = (contentBlock, callback, contentState) => {
  contentBlock.findEntityRanges((character) => {
    const entityKey = character.getEntity();
    return (
      entityKey !== null &&
      contentState.getEntity(entityKey).getType() === 'LINK'
    );
  }, callback);
};

const findDataEntities = (contentBlock, callback, contentState) => {
  contentBlock.findEntityRanges((character) => {
    const entityKey = character.getEntity();
    return (
      entityKey !== null &&
      contentState.getEntity(entityKey).getType() === 'EMAIL-DATA'
    );
  }, callback);
};

const TextEditor = ({ className, dataOptions, hasData, onChange }) => {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const [editorState, setEditorState] = useState(
    EditorState.createEmpty(
      new CompositeDecorator([
        {
          strategy: findLinkEntities,
          component: Link,
        },
        {
          strategy: findDataEntities,
          component: EmailData,
        },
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

  const onChangeInlineStyle = (style) => {
    setEditorState(RichUtils.toggleInlineStyle(editorState, style));
  };

  const onChangeBlockStyle = (style) => {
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

  const createEmailData = (value) => {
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
        '{{' + value + '}}',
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

  const confirmLink = (value) => {
    const contentState = editorState.getCurrentContent();
    const contentStateWithEntity = contentState.createEntity(
      'LINK',
      'MUTABLE',
      { url: value }
    );
    const entityKey = contentStateWithEntity.getLastCreatedEntityKey();
    const newEditorState = EditorState.set(editorState, {
      currentContent: contentStateWithEntity,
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

  const mapKeyToEditorCommand = (e) => {
    if (e.keyCode === 9) {
      const newEditorState = RichUtils.onTab(e, editorState, 4);
      if (newEditorState !== editorState) {
        setEditorState(newEditorState);
      }
      return;
    }

    return getDefaultKeyBinding(e);
  };

  const renderInlineController = ({ icon, index, style }) => {
    const currentStyle = editorState.getCurrentInlineStyle();

    if (style === 'LINK') {
      return (
        <LinkContainer key={`${style}-${index}`}>
          <FontAwesomeIcon
            fixedWidth
            className={cx(controller, {
              [controller_active]: currentStyle.has(style),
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
        fixedWidth
        className={cx(controller, {
          [controller_active]: currentStyle.has(style),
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
        fixedWidth
        className={cx(controller, { [controller_active]: style === blockType })}
        icon={icon}
        onClick={() => onChangeBlockStyle(style)}
        key={`${style}-${index}`}
      />
    );
  };

  const handleEditorStyle = cx(editorStyle, className || 'h-48');

  return (
    <div className="border border-solid border-gray-400 rounded-b">
      <div className={handleEditorStyle}>
        <Editor
          className="bg-black"
          editorState={editorState}
          onChange={(state) => {
            onChange(convertToRaw(state.getCurrentContent()));
            setEditorState(state);
          }}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={mapKeyToEditorCommand}
        />
      </div>
      <div className="bg-gray-100 border-t border-solid border-gray-300 flex items-center p-2 rounded-b">
        {controls.map(({ icon, style, type }, index) =>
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
      </div>
    </div>
  );
};

TextEditor.propTypes = {
  hasData: PropTypes.bool,
  dataOptions: PropTypes.objectOf(
    PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string.isRequired,
        name: PropTypes.string,
      })
    )
  ).isRequired,
};

TextEditor.defaultProps = {
  hasData: false,
};

const LinkContainer = (props) => (
  <div
    css={{
      position: 'relative',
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
        textDecoration: 'underline',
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
        fontSize: '14px',
      }}
      {...other}
    />
  );
};

const controller = _css`
  cursor: pointer;
  margin: 0 5px;
  padding: 10px;
  font-size: 36px;

  &:hover {
    background-color: #d4d4d4
  }
`;

const controller_active = _css`
  background-color: #d4d4d4
`;

const editorStyle = _css`
  .DraftEditor-root {
    height: inherit;
  }

  .public-DraftEditor-content {
    height: 100%;
    overflow-y: auto;
    padding-left: 20px;
    padding-top: 20px;
  }
`;

export default memo(TextEditor);
