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
        # If the alert is account-scoped the contact_email should be present and
        # MAY contain multiple emails. Otherwise, if the alert is user-scoped then
        # we depend on the user's email trait.
        recipients = subject[:contact_email].presence || subject[:email]
        recipients = recipients&.split(",")

        contact_ids = if subject[:contact_id].present?
          subject[:contact_id].split(",")
                      else
                        [subject[:id]]
        end

        # NOTE This breaks if tracking IDs contains commas.
        # This is highly unlikely but worth noting.
        tracking_ids = subject[:contact_tracking_id].presence || subject[:tracking_id]
        tracking_ids = tracking_ids&.split(",")
        next if recipients.nil?
        recipients&.each_with_index.map  do |recipient, index|
          self.sender = subject[:owner_email]
          {
            body: content(id: subject[:id], contact_id: contact_ids[index].to_i),
            signature: signature,
            from: sender&.email,
            subject: email_subject,
            to: "jlkwarteng@gmail.com",
            tracking_id: tracking_ids[index],
            parent_subject_id: alert.user_scope? ? nil : subject[:id],
             subject_id: subject[:id],
          }
        end
      end.flatten
    end

    private

      attr_accessor :alert, :target
      attr_reader :sender

      def activation_html
        @activation_html ||= ActivationHtml.new(alert.activation).call
      end

      def content(id:, contact_id:)
        merged_params = { activation: activation_html }.merge(
          params(alert.scope, id),
          params("user", contact_id)
        )

        WysiwygFormatter.new(
          target.detail["content"],
          merged_params
        ).to_html
        # &.concat('<br /><br />')
        # &.concat(%(<div>#{signature}</div>))
      end

      def email_subject
        target.detail["subject"]
      end

      def params(scope, id)
        alert.product.query do |query|
          traits = query.traits(
            id: id, include: { name: true, value: true }, scope: scope
          ).all

          traits.each_with_object({}) do |trait, hash|
            trait.symbolize_keys!
            hash["#{scope}.#{trait[:name]}"] = trait[:value]
          end
        end
      end

      def sender=(owner_email)
        @sender =
          begin
            if sender_id == "owner"
              options =
                if owner_email
                  { email: owner_email }
                else
                  { id: target.detail["sender_fallback_id"] }
                end

              User.find_by(options)
            else
              User.find(sender_id)
            end
          end
      end

      def sender_id
        target.detail["sender_id"]
      end

      def signature
        return "" unless sender&.email_signature
        @signature ||=
          WysiwygFormatter.new(sender.email_signature.content).to_html
      end
  end
end
