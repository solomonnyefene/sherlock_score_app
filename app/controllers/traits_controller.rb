class TraitsController < KmAuthenticatedController
  load_and_authorize_resource :product
  respond_to :json

  def index
    @traits = @product.query do |query|
      %w[user group].flat_map do |scope|
        query.traits(
          scope: scope,
          include: { id: true, name: true }
        ).map do |row|
          row['scope'] = scope
          row
        end
      end
    end
  end
end
