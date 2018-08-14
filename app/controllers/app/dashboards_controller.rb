module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

    def summary
      authorize! :read, @score

      with_reporting_db do |db|
         @average_score = db.average_score(@score.id, query_params)
         @total_score = db.total_score(@score.id, query_params)
         @count = db.count_active_users(@score.id, query_params)
         @over_time = db.score_over_time(@score.id, query_params)
      end
    end

    def charts
      authorize! :read, @score

      with_reporting_db do |db|
        @active_users_count = db.count_active_users(@score.id, **query_params)
        @over_time = db.score_over_time(@score.id, **query_params)
        @active_users = db.active_users_over_time(@score.id, **query_params)
        @last_export = db.updated_at
        @quantiles = db.score_quantiles(@score.id, **query_params).map do |quantile|
          segment = @score.segments.find_by(
            default_segment_id: 5 - quantile[:bucket].to_i
          )

          quantile[:segment_id] = segment.id
          quantile
        end
      end
    end

    def top_users
      authorize! :read, @score

      with_reporting_db do |db|
        @top_users = db.top_active_users(@score.id, **query_params)
      end
    end

    def top_accounts
      authorize! :read, @score

      with_reporting_db do |db|
        @top_accounts = db.top_accounts(@score.id, **top_accounts_params)
      end
    end

    def event_breakdown
      authorize! :read, @score

      with_reporting_db do |db|
        @events = db.score_breakdown(@score.id, **query_params)
      end
    end

    private

    def top_accounts_params
      query_params.merge(
        display_trait: @score.product.account_display_name_mapping || 'name',
        trait_scope: @score.product.account_id_mapping === 'group id' ? 'group' : 'user'
      )
    end

    def query_params
      { lookback: @score.lookback_in_days }
    end

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
