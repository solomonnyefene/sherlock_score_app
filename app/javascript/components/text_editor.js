import React, { useState } from 'react';
import 'draft-js/dist/Draft.css';
import DataButton from './data_dropdown';
import LinkInput from './link_input';
import {
  CompositeDecorator,
  ContentState,
  Editor,
  EditorState,
  Modifier,
  RichUtils,
  convertFromRaw,
  convertToRaw,
  getDefaultKeyBinding,
} from 'draft-js';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { _css, cx } from './styling';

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

const TextEditor = ({ className, content, dataOptions, hasData, onChange }) => {
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlValue, setUrlValue] = useState('');
  const contentState = content
    ? convertFromRaw(content)
    : ContentState.createFromText('');
  const [editorState, setEditorState] = useState(
    EditorState.createWithContent(
      contentState,
      new CompositeDecorator([
        {
          component: Link,
          strategy: findLinkEntities,
        },
        {
          component: EmailData,
          strategy: findDataEntities,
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
      change(newState);
      return true;
    }
    return false;
  };

  const onChangeInlineStyle = (style) => {
    change(RichUtils.toggleInlineStyle(editorState, style));
  };

  const onChangeBlockStyle = (style) => {
    change(RichUtils.toggleBlockType(editorState, style));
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

      change(nextEditorState)
    } else {
      change(editorState)
    }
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

    change(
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
        change(newEditorState);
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

  const change = (newState) => {
    const oldRawState = convertToRaw(editorState.getCurrentContent());
    const newRawState = convertToRaw(newState.getCurrentContent());
    setEditorState(newState);

    if (oldRawState === newRawState) return;

    onChange(newRawState);
  };

  return (
    <div className="border border-gray-400 border-solid rounded-b">
      <div className={handleEditorStyle}>
        <Editor
          className="bg-black"
          editorState={editorState}
          onChange={change}
          handleKeyCommand={handleKeyCommand}
          keyBindingFn={mapKeyToEditorCommand}
        />
      </div>
      <div className="flex items-center p-2 bg-gray-100 border-t border-gray-300 border-solid rounded-b">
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

const LinkContainer = (props) => <div className="relative" {...props} />;

const Link = ({ contentState, entityKey, ...other }) => {
  const { url } = contentState.getEntity(entityKey).getData();

  return <a href={url} className="text-blue-600 underline" {...other} />;
};

const EmailData = ({ contentState, entityKey, ...other }) => {
  return (
    <span
      className="py-1 text-sm bg-gray-100 border border-gray-300 border-solid rounded-sm"
      {...other}
    />
  );
};

const controller = _css`
  cursor: pointer;
  margin: 0 5px;
  padding: 10px;
  font-size: 15px;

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

  .public-DraftStyleDefault-block, .public-DraftStyleDefault-ol {
    line-height: 1.4em;
  }
`;

export default TextEditor;
