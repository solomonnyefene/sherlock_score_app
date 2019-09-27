module App
  class ActivationDetailsController < KmAuthenticatedController
    load_and_authorize_resource :score, parent: true

    def show
      score.product.query do |query|
        @details = query.groups(
          profile_id: score.id,
          profile_only: true
        ).all
      end
    end

    private

    attr_accessor :score
  end
end
