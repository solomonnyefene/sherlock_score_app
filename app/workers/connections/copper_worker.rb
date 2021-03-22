require_relative '../../services/providers/hubspot/user_to_contact'

module Connections
  # Public: Sync tracked user and group details to a matching Copper objects.
  #
  #         We want to keep Sherlock and Copper in sync. This worker
  #         is responsible sending matched users and groups to Copper
  #         via their API.
  #         NOTE The matching (data-in) process is handled by the
  #              CopperCompanyAndPeopleTraitsWorker.
  class CopperWorker
    include Sidekiq::Worker
    include Enrichment

    sidekiq_options queue: :background

    def perform(result)
      self.result = result
      self.mapper = Providers::TraitMapper.traits_for_score(score_name, prefix: true)
      create_client
      check_setup

      users.each do |user|
        update_user(user)
      end

      groups.each do |group|
        update_group(group)
      end
    end

    private

    attr_accessor :client, :result, :fields, :mapper, :api_token

    def score_name
      result['score_name']
    end

    def create_client
      authorization =
        ConnectionAuthorization.find(result['connection_authorization_id'])

      self.client =
        Providers::Copper::Client.new(
          api_token: authorization.credentials['api_token'],
          email: authorization.credentials['email']
        )

      self.api_token = authorization.credentials['api_token']
    end

    # Caching the response from Copper::CheckSetup (it calls the Copper API).
    # Reducing the number of requests is helpful -- this job runs frequently
    # and in high volume.
    #
    def check_setup
      @fields = Rails.cache.fetch("copper/#{score_name}", skip_nil: true, expires_in: 12.hours) do
        Providers::Copper::CheckSetup.run(
          client: client, score_name: score_name
        )
      end
    end

    def update_group(group)
      id = copper_id(group)
      return unless id

      company = Providers::Copper::GroupToCompany.new(
        group: group,
        copper_id: id,
        fields: fields,
        score_name: score_name
      ).call

      client.update_company(id, company)
    # rescue => e
    #   log("failed to update company in copper - group_id=#{group['id']} copper_id=#{id} status=#{e.response && e.response[:status]} err=#{e.message}")

    end

    def update_user(user)
      id = copper_id(user)
      return unless id

      update_copper_entity(user)
    # rescue => e
    #   log("failed to update person - user_id=#{user['id']} copper_id=#{id} status=#{e&.response&.dig(:status)} err=#{e&.message}")
    end

    def update_copper_entity(user)
      is_lead = user.dig('traits', 'copper_entity_type') == 'lead'

      if is_lead
        update_lead(user)
      else
        update_person(user)
      end
    end

    def update_lead(user)
      id = copper_id(user)
      return unless id

      lead = Providers::Copper::UserToLead.new(
        score_name: score_name,
        user: user,
        fields: fields,
      ).call
      resp = client.update_lead(id, lead)

      # Faraday::ResourceNotFound suggests the Lead no longer exists, possibly
      # because it was converted to a Contact (Person). And so we remove the
      # existing Copper traits which were mapped to the Lead. During next sync
      # the system will search Copper for a matching Contact.
      #
      if resp == Faraday::ResourceNotFound
        tracker = Providers::Sherlock.new(api_token)
        tracker.update_user(user['tracking_id'], unset_copper_traits)
      end
    # rescue => e
    #   log("failed to update lead - user_id=#{user['id']} copper_id=#{id} status=#{e&.response&.dig(:status)} err=#{e&.message}")
    end

    def update_person(user)
      id = copper_id(user)
      return unless id

      person = Providers::Copper::UserToPerson.new(
        score_name: score_name,
        user: user,
        fields: fields,
      ).call
      client.update_person(id, person)
    # rescue => e
    #   log("failed to update person in copper - user_id=#{user['id']} copper_id=#{id} status=#{e.response && e.response[:status]} err=#{e.message}")
      
    end

    def copper_id(subject)
      id = subject.dig('traits', 'copper_id')
      id.present? && is_number?(id) && id
    end

    def updates(subject, fields)
      attrs = custom_attributes_for(score_name, subject)
      attrs.each_with_object([]) do |(k, v), list|
        field = fields.detect{ |f| f['name'] == k.titleize }
        next unless field.present?

        list.push({
          custom_field_definition_id: field['id'],
          value: v
        })
      end.compact
    end

    def users
      @users ||= result['users']
    end

    def groups
      @groups ||= result['groups']
    end

    def score_name
      @score_name ||= result['score_name']
    end

    def log(message)
      logger.info("#{self.class}: #{message}")
    end

    def is_number?(str)
      true if Float(str) rescue false
    end

    def unset_copper_traits
      {
        copper_id:          nil,
        copper_entity_type: nil,
        copper_profile_url: nil
      }
    end
  end
end
