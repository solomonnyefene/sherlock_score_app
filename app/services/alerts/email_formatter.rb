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
          subject: email_subject
        }
      end
    end

    private

    attr_accessor :target

    def email_subject
      target.detail['subject']
    end
  end
end
