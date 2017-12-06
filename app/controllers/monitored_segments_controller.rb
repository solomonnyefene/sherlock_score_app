class MonitoredSegmentsController < AuthenticatedController
  load_and_authorize_resource :connection
  #load_and_authorize_resource :monitored_segment, :through => :score
  skip_before_action :verify_authenticity_token, :only => :create # per https://github.com/GeekPark/gpk_account/issues/183

  def index
    render json: {
      success: true,
      data: {
        monitoredSegments: connection.monitored_segments
      }
    }
  end

  def create
    @monitored_segment = connection.monitored_segments.create(monitored_segment_params)
    render json: {
      success: true,
      data: {
        monitoredSegment: monitored_segment
      }
    }
  end

  private

  def connection
    @connection
  end

  def monitored_segment
    @monitored_segment
  end

  def monitored_segment_params
    {
      segment_type: params.require(:segment_type),
      segment: params.require(:segment),
      config: params.require(:config),
      score_id: params.require(:score_id),
      connection_id: connection.id
    }
  end
end
