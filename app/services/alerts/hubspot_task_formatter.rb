module Alerts
  # Public: Convert objects into a format expected by the Hubspot
  #         engagement API.
  class HubspotTaskFormatter
    def initialize(alert)
      self.alert = alert
    end

    # Public: Accepts a list of subjects and formats them for passing
    #         to the Hubspot engagement API.
    #
    # subjects - An Array of Hashes containing data on either users or
    #            accounts, in the following format:
    #
    #            :hubspot_id - A String representing the ID value of this
    #                          record in Hubspot.
    #            :hubspot_owner_id - A String of the ID for the Hubspot
    #                                record owner.
    #
    # Returns Array of Hashes with keys { :company_id, :contact_id, :description, :hubspot_owner_id, :title }
    def format_messages(subjects)
      return [] if subjects.empty?

      subjects.map do |subject|
        {
          description: description,
          hubspot_owner_id: subject[:hubspot_owner_id],
          title: title
        }.merge(hubspot_id(subject[:hubspot_id]))
      end
    end

    private

    attr_accessor :alert

    delegate :target, to: :alert

    def hubspot_id(id)
      {
        "#{hubspot_prefix}_id".to_sym => id
      }
    end

    def hubspot_prefix
      alert.scope == 'account' ? 'company' : 'contact'
    end

    def description
      target.detail['description']
    end

    def title
      target.detail['title']
    end
  end
end
