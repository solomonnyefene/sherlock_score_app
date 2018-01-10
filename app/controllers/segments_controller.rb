class SegmentsController < KmAuthenticatedController
  load_and_authorize_resource :product

  SEGMENTS_FETCHING_ERROR = 'There was an error fetching your segments.'.freeze

  def index
    response = Kissmetrics::CAR::Segments.for(@product)

    if response.successful?
      @segments = response.payload[:segments].to_a
    else
      render_error status: 500, messages: [SEGMENTS_FETCHING_ERROR]
    end
  end

  # for saving, don't forget to validate first
end
