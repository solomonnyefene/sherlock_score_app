import { toArray } from 'underscore';
import Message from 'models/engage_v2/message';

/**
 * The message filters support a variety of message-related events. The API
 * supports multiple messages being selected, however the UI (for now) will
 * only accept a single message being selected.
 *
 * @attribute {Array<number>} message_ids - The list of message IDs.
 */
const MessageMixin = {
  name: 'message',

  defaultAttributes: {
    messages: []
  },

  parse: function (attrs, product) {
    const { message_ids } = attrs;
    const messageId = message_ids && message_ids[0];

    if (messageId) {
      const message = product.getMessages().get(messageId);

      if (message) {
        attrs.messages = [message];
      }
    }
  },

  hasError: function () {
    const [message] = this.get('messages') || [];

    if (!(message instanceof Message)) {
      return 'no message selected';
    }
  },

  attributes: {
    messages: {
      set: function (messages) {
        const [message] = toArray(messages);

        if (message instanceof Message) {
          this._attributes.messages = [message];
        }
      },

      serialize: function (hash) {
        const messageIds = [];
        const [message] = toArray(this._attributes.messages);

        if (message instanceof Message) {
          messageIds.push(message.id);
        }

        hash.message_ids = messageIds;
      }
    }
  }
};

export default MessageMixin;
