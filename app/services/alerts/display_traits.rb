module Alerts
  module DisplayTraits
    private

      def account_display_traits(subject)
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

      def user_display_traits(subject)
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
