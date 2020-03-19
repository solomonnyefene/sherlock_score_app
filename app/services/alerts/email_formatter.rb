require 'draftjs_exporter/entities/link'

module Alerts
  # Public: Convert objects into a format for emails.
  class EmailFormatter
    def initialize(alert)
      self.target = alert.target
    end

    # Public: Accepts a list of subjects and formats them into an email
    #         that we will send via Gmail.
    #
    #         Mostly this looks like creating the body of the email by
    #         inserting user data into the variable placeholders in the
    #         associated email template.
    #
    # subjects - An Array of Hashes containing data on either users or
    #            accounts.
    #
    # Returns Array of Hashes
    def format_messages(subjects)
      subjects.map do |subject|
        {
          body: body(name: subject[:display_name]),
          from: from,
          subject: email_subject,
          to: subject[:contact_email].presence || subject[:email]
        }
      end
    end

    private

    attr_accessor :target

    def body(name: '')
      return '' unless content.present?
      draftjs
        .call(content)
        &.sub('{{name}}', name || '')
    end

    def content
      @content ||= target.detail['content']&.deep_symbolize_keys
    end

    def draftjs
      @draftjs ||= DraftjsExporter::HTML.new(draftjs_config)
    end

    def draftjs_config
      {
        entity_decorators: {
          'EMAIL-DATA' => Proc.new { |parent, _| parent },
          'LINK' => DraftjsExporter::Entities::Link.new(className: 'link')
        },
        block_map: {
          'ordered-list-item' => {
            element: 'li',
            wrapper: ['ol', { className: 'list-decimal' }]
          },
          'unordered-list-item' => {
            element: 'li',
            wrapper: ['ul', { className: 'list-disc' }]
          },
          'unstyled' => { element: 'p' }
        },
        style_map: {
          'BOLD' => { fontStyle: 'bold' },
          'ITALIC' => { fontStyle: 'italic' },
          'UNDERLINE' => { textDecoration: 'underline' }
        }
      }
    end

    def email_subject
      target.detail['subject']
    end

    def from
      User.find(target.detail['sender_id']).email
    end
  end
end
