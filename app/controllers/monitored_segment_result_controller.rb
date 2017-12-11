class MonitoredSegmentResultController < ApplicationController

  skip_before_action :verify_authenticity_token, :only => :index # per https://github.com/GeekPark/gpk_account/issues/183

  def index
    # Get `connection_manifests` for a MSI
    # Fanout.


    render json: {
      success: true
    }
  end
end
