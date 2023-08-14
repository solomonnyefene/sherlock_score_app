require "csv"

# The factory is the entry point to the query layer and provides
# access to the various query classes.
#
# A factory instance is currently accessible via a helper on the product model:
#
#    product.query { |factory| ... }
#
module Query
  class Factory
    def initialize(connection, **defaults)
      @connection = connection
      @defaults = defaults
    end

    def adoption_over_time(**options)
      wrap(AdoptionOverTime, options)
    end

    def frequency_change(**options)
      wrap(FrequencyChange, options)
    end

    def frequency_over_time(**options)
      wrap(FrequencyOverTime, options)
    end

    def events(**options)
      wrap(Events, options)
    end

    def events_over_time(**options)
      wrap(EventsOverTime, options)
    end

    def events_by_group(**options)
      wrap(EventsByGroup, options)
    end

    def groups(**options)
      wrap(Groups, options)
    end

    def group_summary(**options)
      wrap(GroupSummary, options)
    end

    def misc
      Misc.new(@connection, **@defaults)
    end

    def traits(**options)
      wrap(Traits, options)
    end

    def users(**options)
      wrap(Users, options)
    end

    def users_over_time(**options)
      wrap(UsersOverTime, options)
    end

    def user_summary(**options)
      wrap(UserSummary, options)
    end

    def segmentation(**options)
      wrap(Segmentation, options)
    end

    def segmentation_total(**options)
      wrap(SegmentationTotal, options)
    end

    def home_feed(**options)
      wrap(HomeFeed, options)
    end

    def segmentation_sherlock(**options)
      wrap(SegmentationSherlock, options)
    end

    def privacy
      Privacy.new(@connection, **@defaults)
    end

    def target_executions(**options)
      wrap(TargetExecutions, options)
    end

    def insights(**options)
      wrap(Insights, options)
    end
    def insights_summary(**options)
      wrap(InsightsSummary, options)
    end

    def target_execution_summary(**options)
      wrap(TargetExecutionSummary, options)
    end

    private

      def wrap(klass, options)
        query = klass.new(@defaults.merge(options))
        Executor.new(@connection, query)
      end
  end
end
