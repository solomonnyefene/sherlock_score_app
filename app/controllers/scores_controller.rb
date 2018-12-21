class ScoresController < KmAuthenticatedController
  skip_before_action :verify_authenticity_token
  after_action :close_reporting_db_connection, only: %i(create update)

  load_and_authorize_resource :product
  load_resource :score, through: :product

  def index
    @scores = @product.scores
  end

  def show; end

  def create
    authorize! :create, @score.product

    if @score.save
      db.refresh!(@score.id, event_weights: @score.event_weights, lookback: @score.lookback)
    else
      render_error(status: 400, messages: @score.errors.full_messages)
    end
  end

  def update
    authorize! :create, @score.product

    if @score.update(update_params)
      db.refresh!(@score.id, event_weights: @score.event_weights, lookback: @score.lookback)
    else
      render_error(status: 400, messages: @score.errors.full_messages)
    end
  end

  private

  def create_params
    params.permit(:product_id).merge(update_params)
  end

  def update_params
    {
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
    @db ||= ReportingDB::Connection.new(@product.reporting_database, @product.timezone)
  end

  def close_reporting_db_connection
    db.close
  end
end
