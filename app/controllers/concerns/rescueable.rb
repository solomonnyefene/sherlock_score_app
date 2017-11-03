module Rescueable
  extend ActiveSupport::Concern

  included do
    rescue_from ::ActionController::ParameterMissing, with: :invalid_request
    rescue_from ::JWT::VerificationError, with: :unauthorized
    rescue_from ::JWT::DecodeError, with: :unauthorized
    rescue_from ::JWT::InvalidIssuerError, with: :unauthorized
    rescue_from ::JWT::InvalidAudError, with: :unauthorized
    rescue_from ::CanCan::AccessDenied, with: :forbidden
    rescue_from ::ActiveRecord::RecordNotFound, with: :not_found
  end

  def render_error(**kwargs)
    json = kwargs.slice(:status, :messages).compact

    render json: json, status: kwargs[:status]
  end

  def invalid_request(exception)
    render_error(status: 400, messages: [exception.message])
  end

  def unauthorized
    render_error(status: 401, messages: ['Unauthorized'])
  end

  def forbidden(e)
    render_error(status: 403, messages: [e.message])
  end

  def not_found(exception)
    render_error(status: 404, messages: [exception.message])
  end
end
