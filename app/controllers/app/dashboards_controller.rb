module App
  class DashboardsController < KmAuthenticatedController
    load_resource :score

    BUCKET_TO_NAME = {
      1 => 'Least engaged',
      2 => 'Passive',
      3 => 'Slightly engaged',
      4 => 'Most engaged'
    }.freeze

    def summary
      authorize! :read, @score

      with_reporting_db do |db|
         @over_time = db.score_over_time(@score.id, query_params)

         @total_score = @over_time.blank? ? 0 : @over_time.first['total_score']
         @average_score = @over_time.blank? ? 0 : @over_time.first['avg_score']
         @count = @over_time.blank? ? 0 : @over_time.first['active_users']
      end
    end

    def charts
      authorize! :read, @score

      with_reporting_db do |db|
        @over_time = db.score_over_time(@score.id, **query_params)
        @active_users_count = @over_time.blank? ? 0 : @over_time.first['active_users']
        @last_export = db.updated_at
        @quantiles = db.score_quantiles(@score.id, **query_params).map do |quantile|
          segment = @score.segments.find_by(
            default: true,
            name: BUCKET_TO_NAME[quantile['bucket'].to_i]
          )

          if segment
            quantile[:segment_id] = segment.id
            quantile
          end
        end.compact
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
        display_trait: @score.product.display_trait,
        trait_scope: @score.product.display_trait_scope
      )
    end

    def query_params
      { lookback: @score.lookback_in_days }
    end

    def with_reporting_db(&_block)
      product = @score.product
      db = ReportingDB::Connection.new(product.reporting_database, product.timezone)

      begin
        yield db
      ensure
        db.close
      end
    end
  end
end
