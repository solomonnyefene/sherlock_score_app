module Alerts
  NO_VALUE = "_no value found_".freeze

  # Public: Convert objects into a format expected by the Hubspot
  #         engagement API.
  class HubspotTaskFormatter
    include ActionView::Helpers::DateHelper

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
        case action
        when "timeline_event"
          format_timeline_event(subject)
        when "task"
          format_task(subject)
        # Before the HubSpot target supported an action field, it
        # was assumed that it was an action of the type task.
        # We must default to task when no action field is defined since
        # a migration was not executed.
        else
          format_task(subject)
        end
      end
    end

    private

      attr_accessor :alert

      delegate :target, to: :alert

      def format_timeline_event(subject)
        msg = {
          id: subject[:id].to_s + "-" + Time.now.to_i.to_s,
          objectId: subject[:hubspot_id],
          actionName: alert.name,
          extraData: {
            traits: {}
          }
        }

        if alert.scope === "account"
          msg["eventTypeId"] = "1005840"
          msg["accountName"] = subject[:group_name] || subject[:display_name]
          msg["accountLink"] = subject[:group_url]
          msg["extraData"] = {
            traits: timeline_event_account_traits(subject)
          }
        else
          msg["eventTypeId"] = "1005841"
          msg["email"] = subject[:email]
          msg["userName"] = subject[:display_name]
          msg["userLink"] = subject[:url]
          msg["extraData"] = {
            traits: timeline_event_user_traits(subject)
          }
        end

        msg
      end

      def format_task(subject)
        {
          subject_id: subject[:id],
          description: description,
          hubspot_owner_id: subject[:hubspot_owner_id],
          title: title,
        }.merge(hubspot_id(subject[:hubspot_id]))
      end

      def hubspot_id(id)
        {
          "#{hubspot_prefix}_id".to_sym => id
        }
      end

      def hubspot_prefix
        alert.scope == "account" ? "company" : "contact"
      end

      def description
        target.detail["description"]
      end

      def title
        target.detail["title"]
      end

      def action
        target.detail["key"]
      end

      def timeline_event_user_traits(subject)
        lines = display_traits.map do |trait|
          case trait
          when "score"
            ["User score", score_summary(subject)]
          when "activation_rate"
            ["Activation", percentage(subject[:activation_rate])]
          when "email"
            next unless subject[:email]
            ["Email address", subject[:email]]
          when "group_name"
            next unless subject[:group_name]
            ["Account name", (subject[:group_name] || subject[:display_name])]
          when "adoption_rate_recent"
            ["Adoption rate (recent)", percentage(subject[:adoption_rate_recent])]
          when "adoption_rate_overall"
            ["Adoption rate (overall)", percentage(subject[:adoption_rate_overall])]
          when "segments"
            next unless alert.score
            segments = alert.score.segments.where(id: subject[:segments].to_s.split(","))
            next unless segments.present?
            ["Segments", segments.map(&:name).join(", ")]
          when "first_seen"
            ["Tenure", tenure(subject[:first_seen])]
          when "last_seen"
            ["Last active", days_ago(subject[:last_seen])]
          when /^user_trait_(\d+)$/
            name = user_traits[Regexp.last_match(1).to_i] || ""
            field = "user_trait_#{Regexp.last_match(1)}".to_sym
            [name.capitalize, (subject[field] || NO_VALUE)]
          else
            raise NotImplementedError, "can't format trait: #{trait}"
          end
        end

        lines.compact.to_h
      end

      def timeline_event_account_traits(subject)
        lines = display_traits.map do |trait|
          case trait
          when "score"
            ["Account score", score_summary(subject)]
          when "activation_rate"
            ["Activation", percentage(subject[:activation_rate])]
          when "active_users"
            ["Active users", subject[:active_users]]
          when "total_users"
            ["Total users", subject[:total_users]]
          when "adoption_rate_recent"
            ["Adoption rate (recent)", percentage(subject[:adoption_rate_recent])]
          when "adoption_rate_overall"
            ["Adoption rate (overall)", percentage(subject[:adoption_rate_overall])]
          when "active_user_percentage"
            ["Active user percentage", percentage(subject[:active_user_percentage])]
          when "segments"
            next unless @alert.score
            segments = @alert.score.segments.where(id: subject[:segments].to_s.split(","))
            next unless segments.present?
            ["Segments", segments.map(&:name).join(", ")]
          when "first_seen"
            ["Tenure", tenure(subject[:first_seen])]
          when "last_seen"
            ["Last active", days_ago(subject[:last_seen])]
          when /^group_trait_(\d+)$/
            name = group_traits[Regexp.last_match(1).to_i] || ""
            field = "group_trait_#{Regexp.last_match(1)}".to_sym
            [name.capitalize, (subject[field] || NO_VALUE)]
          else
            raise NotImplementedError, "can't format trait: #{trait}"
          end
        end

        lines.compact.to_h
      end

      def display_traits
        alert.display_traits || alert.default_display_traits
      end

      def user_traits
        @user_traits ||= traits_by_scope(:user)
      end

      def group_traits
        @group_traits ||= traits_by_scope(:group)
      end

      def traits_by_scope(scope)
        @alert.product.query do |query|
          query
            .traits(scope: scope, include: { id: true, name: true })
            .map { |row| [row["id"], row["name"]] }
            .to_h
        end
      end

      def score_summary(subject)
        "#{score(subject[:score])} #{score_change(subject[:score_change])}"
      end

      def score_change(value)
        "(#{value.to_f >= 0.0 ? '⬆︎' : '⬇︎'}#{score(value.to_f.abs)} vs #{alert.score.lookback}d ago)"
      end

      def score(value)
        (value.to_f * 100).round(1)
      end

      def percentage(value)
        "#{(value.to_f * 100).round}%"
      end

      def tenure(first_seen)
        if first_seen.nil?
          NO_VALUE
        else
          distance_of_time_in_words_to_now(Time.at(first_seen / 1000))
        end
      end

      def days_ago(days_ago)
        if days_ago.nil?
          NO_VALUE
        elsif days_ago == 0
          "today"
        else
          date = days_ago.is_a?(Integer) ? days_ago.days.ago : days_ago
          "#{distance_of_time_in_words_to_now(date)} ago"
        end
      end
  end
end
