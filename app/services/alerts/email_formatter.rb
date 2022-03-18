module Alerts
  # Public: Convert objects into a format for emails.
  class EmailFormatter
    def initialize(alert)
      self.alert = alert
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
        self.sender = subject[:owner_email]
        {
          body: content(id: subject[:id]),
          from: sender&.email,
          subject: email_subject,
          to: subject[:contact_email].presence || subject[:email],
          tracking_id: subject[:tracking_id]
        }
      end
    end

    private

    attr_accessor :alert, :target
    attr_reader :sender

    def activation_html
      @activation_html ||= ActivationHtml.new(alert.activation).call
    end

    def content(id:)
      @content ||=
        WysiwygFormatter.new(
          target.detail['content'],
          { activation: activation_html }.merge(params(id))
        ).to_html
        &.concat('<br /><br />')
        &.concat(%(<div>#{signature}</div>))
    end

    def email_subject
      target.detail['subject']
    end

    def params(id)
      alert.product.query do |query|
        %w(group user).map do |scope|
          {
            scope => query.traits(
              id: id, include: { name: true, value: true, data_type: true }, scope: scope
            ).all
          }
        end
      end.each_with_object({}) do |scoped_traits, hash|
        scoped_traits.each do |key, traits|
          traits.each do |trait|
            trait.symbolize_keys!
            hash["#{key == 'group' ? 'account' : key}.#{trait[:name]}"] = trait[:value]
          end
        end
      end
    end

    def sender=(owner_email)
      @sender =
        begin
          if sender_id == 'owner'
            options =
              if owner_email
                { email: owner_email }
              else
                { id: target.detail['sender_fallback_id'] }
              end

            User.find_by(options)
          else
            User.find(sender_id)
          end
        end
    end

    def sender_id
      target.detail['sender_id']
    end

    def signature
      return '' unless sender&.email_signature
      @signature ||=
        WysiwygFormatter.new(sender.email_signature.content).to_html
    end
  end
end
