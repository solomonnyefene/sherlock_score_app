module App
  class ScoresController < KmAuthenticatedController
    load_resource :score

    after_action :close_reporting_db_connection, only: %i(create update)

    def show
      authorize! :read, @score.product
    end

    def create
      authorize! :create, @score.product

      if @score.save
        # db.refresh!(event_weights: @score.event_weights)
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    def update
      authorize! :update, @score.product

      if @score.update(update_params)
        # db.refresh!(event_weights: @score.event_weights)
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    def destroy
      authorize! :destroy, @score.product

      if @score.destroy
        # db.refresh!(event_weights: @score.event_weights) ????
      else
        render_error status: 400, messages: @score.errors.full_messages
      end
    end

    private

    def create_params
      params.permit(:product_id).merge(update_params)
    end

    def update_params
      {
        name: params[:name],
        config: params.require(:config).permit!,
        lookback: params[:lookback] || lookback_in_days,
        status: :enqueued,
        status_changed_at: Time.current
      }
    end

    def lookback_in_days
      params[:config][:lookback] / (24 * 60 * 60 * 1000) if params[:config][:lookback]
    end

    def db
      @db ||= ReportingDB::Connection.new(@score.product.reporting_database)
    end

    def close_reporting_db_connection
      db.close
    end
  end
end
