module Connections
  class EtlController < ApplicationController
    skip_before_action :verify_authenticity_token # per https://github.com/GeekPark/gpk_account/issues/183

    def refresh
      product.scores.map do |score|
        SegmentRunnerWorker.perform_async(
          product.id,
          score.id
        )
      end

      head :ok
    end

    private

    def product
      @product = Product.includes(:scores, :segments).find(params[:product_id])
    end

  end
end
