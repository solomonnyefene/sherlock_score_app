class ConnectionConfigsController < AuthenticatedController
  load_and_authorize_resource :score
  load_and_authorize_resource :connection, find_by: :provider
  load_and_authorize_resource :connection_config, through: :score, except: [:create]

  skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

  attr_reader :score

  def create
    @connection_config = ConnectionConfig.create(create_params)
  end

  def update;
    @connection_config.update(update_params)
  end

  private

  def create_params
    params.permit(:active).merge(
      connection_id: connection.id,
      score_id: score.id,
      config: params[:config].permit!
    )
  end

  def update_params
    params.permit(:active).merge(
      config: params[:config].permit!
    )
  end

  def connection
    @connection ||= Connection.includes(:connection_configs).find_by!(provider: params[:provider], product_id: params[:product_id])
  end
end
