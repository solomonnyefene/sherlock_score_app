class ScoresController < KmAuthenticatedController
  skip_before_action :verify_authenticity_token

  load_and_authorize_resource :product
  load_resource :score, through: :product

  def index
    @scores = @product.scores
  end

  def show; end

  def create
    authorize! :create, @score.product

    events = @score["config"]["event_weights"].map{|e| e["filter"]["event"]}

    ActiveRecord::Base.transaction do
      $reporting_db.query("START TRANSACTION")

      @score.save

      # Insert indexes.
      inserts = []
      @score["config"]["event_weights"].each do |event|
        inserts << "(#{event["filter"]["event"]}, #{event["weight"].to_f})"
      end

      # If this failed the entire score save fails.
      $reporting_db.query("INSERT INTO event_weights VALUES #{inserts.join(', ')}")

      # If score.save fails this commit will timeout...
      $reporting_db.query("COMMIT")
    end

  rescue Mysql2::Error => exception
    render_error(status: 500, messages: exception)
  end

  def update
    authorize! :create, @score.product

    events = @score["config"]["event_weights"].map{|e| e["filter"]["event"]}

    ActiveRecord::Base.transaction do
      $reporting_db.query("START TRANSACTION")

      # Drop the current indexes.
      puts "DELETE FROM event_weights WHERE event_id IN (#{events.join(', ')})"
      $reporting_db.query("DELETE FROM event_weights WHERE event_id IN (#{events.join(', ')})")

      @score.update(update_params)

      # Insert indexes.
      inserts = []
      @score["config"]["event_weights"].each do |event|
        inserts << "(#{event["filter"]["event"]}, #{event["weight"].to_f})"
      end

      puts "INSERT INTO event_weights VALUES #{inserts.join(', ')}"
      # If this failed the entire score save fails.
      $reporting_db.query("INSERT INTO event_weights VALUES #{inserts.join(', ')}")

      # If score.save fails this commit will timeout...
      $reporting_db.query("COMMIT")
    end

  rescue Mysql2::Error => exception
    render_error(status: 500, messages: exception)
  end

  private

  def create_params
    {
      product_id: params.require(:product_id),
      config: params.require(:config).permit!
    }
  end

  def update_params
    { config: params.require(:config).permit! }
  end
end
