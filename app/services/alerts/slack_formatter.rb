# The Slack formatter takes an alert instance, and collection of enriched subjects to
# alert on, and generates a formatted message to send to Slack.
#
# Slack uses a markdown-ish format.
#
module Alerts
  class SlackFormatter
    include ActionView::Helpers::DateHelper

    NO_VALUE = "_no value found_".freeze

    def initialize(alert, app_root = ENV["APP_ROOT"])
      @alert = alert
      @app_root = app_root
    end

    def format_messages(subjects)
      return [] if subjects.empty?

      case @alert.frequency
      when "realtime"
        format_realtime_messages(subjects)
      when "daily"
        format_daily_message(subjects)
      else
        raise "unsupported alert frequency: #{@alert.frequency.inspect}"
      end
    end

    private

      def format_realtime_messages(subjects)
        subjects.map do |subject|
          {
            subject_id: subject[:id],
            text: "#{subject_link(subject)} #{banner(:realtime)}",
            attachments: [
              @alert.scope == "user" ? user_attachment(subject) : account_attachment(subject)
            ]
          }
        end
      end

      def format_daily_message(subjects)
        @qualifier = "new" if %w[new_user new_account].include?(@alert.filter_type)

        [
          {
            text: [
              subjects.length,
              @qualifier,
              @alert.scope.pluralize(subjects.length),
              banner(:daily)
            ].compact.join(" "),
            attachments: [subject_list_attachment(subjects)]
          }
        ]
      end

      def banner(frequency)
        @banner ||= case @alert.filter_type
                    when "segment"
                      segment_banner
                    when "activation_rate"
                      activation_banner
                    when "score"
                      score_banner
                    when "custom"
                      custom_banner
                    when "new_account"
                      new_account_banner(frequency)
                    when "new_user"
                      new_user_banner(frequency)
                    else
                      raise "unsupported alert type: #{@alert.filter_type.inspect}"
        end
      end

      def new_account_banner(frequency)
        frequency == :realtime ? "signed up as a new account" : "signed up"
      end

      def new_user_banner(frequency)
        case @alert.new_user_action
        when "signed_up"
          frequency == :realtime ? "signed up as a new user" : "signed up"
        when "joined_account"
          frequency == :realtime ? "joined an account" : "joined accounts"
        end
      end

      def segment_banner
        "entered segment *#{@alert.segment.name}* (#{@alert.score.name})"
      end

      def activation_banner
        "reached *#{@alert.parsed_activation_filter.comparison_string}% activation*"
      end

      def score_banner
        filter = @alert.parsed_score_filter

        case filter
        when FilterTree::ScoreFilter
          case filter.comparison_mode
          when "greater_than"
            "rose above ⬆*#{filter.comparison_string}*"
          when "less_than"
            "dropped below ⬇*#{filter.comparison_string}*"
          end
        when FilterTree::ScoreTrendFilter
          days = filter.compare_to || @alert.score.lookback

          prefix = filter.negate ? "decreased by ⬇" : "increased by ⬆"

          "#{prefix}*#{filter.comparison_string}* vs *#{days} day#{days > 1 ? 's' : ''} ago*"
        end
      end

      def custom_banner
        "triggered alert *#{@alert.name}*"
      end

      concerning :SlackMessageFormatting do
        def display_traits
          @alert.display_traits || @alert.default_display_traits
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

        def user_attachment(subject)
          lines = display_traits.map do |trait|
            case trait
            when "score"
              "*User score:* #{score_summary(subject)}"
            when "activation_rate"
              "*Activation:* #{percentage(subject[:activation_rate])}"
            when "email"
              next unless subject[:email]
              "*Email address:* #{subject[:email]}"
            when "group_name"
              next unless subject[:group_name]
              "*Account name:* #{subject_group_link(subject)}"
            when "adoption_rate_recent"
              "*Adoption rate (recent):* #{percentage(subject[:adoption_rate_recent])}"
            when "adoption_rate_overall"
              "*Adoption rate (overall):* #{percentage(subject[:adoption_rate_overall])}"
            when "segments"
              next unless @alert.score
              segments = @alert.score.segments.where(id: subject[:segments].to_s.split(","))
              next unless segments.present?
              "*Segments:* #{segments.map(&:name).join(', ')}"
            when "first_seen"
              "*Tenure:* #{tenure(subject[:first_seen])}"
            when "last_seen"
              "*Last active:* #{days_ago(subject[:last_seen])}"
            when /^user_trait_(\d+)$/
              name = user_traits[Regexp.last_match(1).to_i] || ""
              # field = "user_trait_#{Regexp.last_match(1)}".to_sym
              field = name.to_sym
              "*#{name.capitalize}:* #{subject[field] || NO_VALUE}"
            else
              raise NotImplementedError, "can't format trait: #{trait}"
            end
          end

          attachment(lines.compact)
        end

        def account_attachment(subject)
          lines = display_traits.map do |trait|
            case trait
            when "score"
              "*Account score:* #{score_summary(subject)}"
            when "activation_rate"
              "*Activation:* #{percentage(subject[:activation_rate])}"
            when "active_users"
              "*Active users:* #{subject[:active_users]}"
            when "total_users"
              "*Total users:* #{subject[:total_users]}"
            when "adoption_rate_recent"
              "*Adoption rate (recent):* #{percentage(subject[:adoption_rate_recent])}"
            when "adoption_rate_overall"
              "*Adoption rate (overall):* #{percentage(subject[:adoption_rate_overall])}"
            when "active_user_percentage"
              "*Active user percentage:* #{percentage(subject[:active_user_percentage])}"
            when "segments"
              next unless @alert.score
              segments = @alert.score.segments.where(id: subject[:segments].to_s.split(","))
              next unless segments.present?
              "*Segments:* #{segments.map(&:name).join(', ')}"
            when "first_seen"
              "*Tenure:* #{tenure(subject[:first_seen])}"
            when "last_seen"
              "*Last active:* #{days_ago(subject[:last_seen])}"
            when /^group_trait_(\d+)$/
              name = group_traits[Regexp.last_match(1).to_i] || ""
              # field = "group_trait_#{Regexp.last_match(1)}".to_sym
              field = name.to_sym
              "*#{name.capitalize}:* #{subject[field] || NO_VALUE}"
            else
              raise NotImplementedError, "can't format trait: #{trait}"
            end
          end

          attachment(lines.compact)
        end

        def subject_list_attachment(subjects)
          lines = subjects.map do |subject|
            if @alert.filter_type == "new_user"
              if @alert.new_user_action == "joined_account"
                "#{subject_link(subject)} joined #{subject_group_link(subject)}"
              else
                subject_link(subject)
              end
            elsif @alert.filter_type == "new_account"
              subject_link(subject)
            elsif @alert.filter_type == "activation_rate"
              "#{subject_link(subject)}'s activation: #{percentage(subject[:activation_rate])}"
            else
              "#{subject_link(subject)}'s score: #{score_summary(subject)}"
            end
          end

          attachment(lines)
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

        def tenure(first_seen)
          if first_seen.nil?
            NO_VALUE
          else
            distance_of_time_in_words_to_now(Time.at(first_seen / 1000))
          end
        end

        def score_summary(subject)
          "#{score(subject[:score])} #{score_change(subject[:score_change])}"
        end

        def score(value)
          (value.to_f * 100).round(1)
        end

        def score_change(value)
          "(#{value.to_f >= 0.0 ? '⬆︎' : '⬇︎'}#{score(value.to_f.abs)} vs #{@alert.score.lookback}d ago)"
        end

        def percentage(value)
          "#{(value.to_f * 100).round}%"
        end

        def attachment(lines)
          {
            fallback: "Upgrade your Slack client to use messages like these.",
            color: "#3686E6",
            text: lines.join("\n"),
            mrkdwn: true,
            mrkdwn_in: %w[text],
          }
        end

        def subject_link(subject)
          "<#{subject[:url]}|#{subject[:display_name]}>"
        end

        def subject_group_link(subject)
          return NO_VALUE unless subject[:group_url]

          "<#{subject[:group_url]}|#{subject[:group_name] || subject[:display_name]}>"
        end
      end
  end
end
