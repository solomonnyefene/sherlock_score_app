module Insights
  class Generator
    def initialize(data_provider)
      @data_provider = data_provider
    end

    protected

      concerning :FormattingData do
        def lookback_days
          lookback = @data_provider.lookback

          "#{lookback} day#{lookback > 1 ? 's' : ''}"
        end

        def event_name(id)
          @data_provider.events[id][:name]
        end

        def percentage(input)
          "#{(input.to_f * 100).round(0)}%"
        end
      end

      concerning :FormattingText do
        def escape(str)
          str # FIXME
        end

        def format_event_list(ids)
          format_unordered_list(ids.map(&method(:format_event)))
        end

        def format_event(id)
          "[event id=#{id}]#{escape(event_name(id))}[/event]"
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
      end
  end
end
