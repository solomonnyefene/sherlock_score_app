module Insights
  module User
    class Generator < Insights::Generator
      def generate
        return "User not found" unless user.exists?
        return "User is blacklisted" if user.blacklisted?

        parts = []
        parts << adoption_section
        parts.join("\n\n")
      end

      private

      def adoption_section
        parts = []

        if !user.done_scored_events?
          parts << format_p("The user hasn't ever done any of the scored events.")
        else
          if !user.done_scored_events_recently?
            parts << format_p(
              "The user's overall adoption rate is #{percentage(user.adoption_rate_overall)},",
              "however they haven't done any scored events recently."
            )
          elsif user.adoption_rate_has_dropped?
            parts << format_p(
              "The user's overall adoption rate is #{percentage(user.adoption_rate_overall)},",
              "but this has dropped to #{percentage(user.adoption_rate_recent)} recently",
              "because they haven't done the following events:"
            )
            parts << format_event_list(user.scored_events_adopted_but_not_done_recently)
          end
          if user.scored_events_never_adopted.length > 0
            parts << format_p("The user has never done the following scored events:")
            parts << format_event_list(user.scored_events_never_adopted)
          end
        end

        parts.join("\n")
      end

      def format_event_list(ids)
        format_unordered_list(ids.map(&method(:format_event)))
      end

      def format_event(id)
        "[event id=#{id}]#{escape(event_name(id))}[/event]"
      end

      def event_name(id)
        @data_provider.events[id][:name]
      end

      def format_list_item(item)
        "[li]#{item}[/li]"
      end

      def format_p(*contents)
        "[p]#{contents.join(' ')}[/p]"
      end

      def format_unordered_list(items)
        "[ul]\n#{items.map { |item| "  #{format_list_item(item)}\n" }.join("")}[/ul]"
      end

      def lookback_days
        lookback = @data_provider.lookback

        "#{lookback} day#{lookback > 1 ? 's' : ''}"
      end

      def escape(str)
        str # FIXME
      end

      def user
        @data_provider
      end
    end
  end
end
