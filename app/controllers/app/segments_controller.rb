module App
  class SegmentsController < KmAuthenticatedController
    load_resource :score

    def index
      authorize! :read, @score

      @segments = @score.segments
    end

    def overview
      authorize! :read, @score

      with_reporting_db do |db|
        @segments = db.segments(**query_params)
      end
    end

    private

    def query_params
      {
        profile_id: @score.id,
        lookback: @score.lookback_in_days,
        scope: params.require(:scope),
        ids: scoped_ids
      }
    end

    def scoped_ids
      case params.require(:scope).to_sym
      when :user
        @score.segments.user.pluck(:id)
      when :account
        @score.segments.account.pluck(:id)
      else
        []
      end
    end

    def with_reporting_db(&_block)
      db = ReportingDB::Connection.new(@score.product.reporting_database)

      yield db

      db.close
    end
  end
end
