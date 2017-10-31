class KmAuthenticatedController < AuthenticatedController
  before_action :register_with_km, unless: :registered_with_km?

  private

  def register_with_km
    redirect_to new_km_registration_path
  end

  # NOTE: If we move away from the single product model, we will have to
  # namespace routes with product IDs and perform authentication against the
  # "current" product
  def registered_with_km?
    current_user.products.any?(&:km_auth_token?)
  end
end
