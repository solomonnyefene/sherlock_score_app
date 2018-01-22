class SegmentsController < KmAuthenticatedController
  load_and_authorize_resource :product

  def index
    response = Kissmetrics::CAR::Segments.all!(km_product_id: @product.km_product_id)

    if response.successful?
      @segments = response.payload[:segments].to_a
    else
      render_error response.error_json
    end
  end

  def create
    response = Kissmetrics::CAR::Segments.create!(create_params)

    if response.successful?
      @segment = response.payload[:segment].to_h
    else
      render_error response.error_json
    end
  end

  def update
    response = Kissmetrics::CAR::Segments.update!(update_params)

    if response.successful?
      @segment = response.payload[:segment].to_h
    else
      render_error response.error_json
    end
  end

  def destroy
    response = Kissmetrics::CAR::Segments.destroy!(destroy_params)

    if response.successful?
      @segment = response.payload[:segment].to_h
    else
      render_error response.error_json
    end
  end

  private

  def create_params
    params.permit(:name).merge(
      filter_definition: params.require(:filter_definition).permit!,
      km_product_id: @product.km_product_id,
      score_segment: true
    ).to_h.deep_symbolize_keys
  end

  # ID and km_product_id are needed to generate the URL of the request to CAR,
  # but are not actually sent along as update params
  def update_params
    params.permit(:id, :name).merge(
      filter_definition: params[:filter_definition], # not required on update
      km_product_id: @product.km_product_id
    ).to_h.compact.deep_symbolize_keys
  end

  def destroy_params
    params.permit(:id).merge(
      km_product_id: @product.km_product_id
    ).to_h.deep_symbolize_keys
  end
end
