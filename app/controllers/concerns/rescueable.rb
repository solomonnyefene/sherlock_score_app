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
    rescue_from ::ActiveRecord::RecordNotUnique, with: :not_unique
    rescue_from ::Faraday::ParsingError, with: :bad_gateway
    rescue_from ::Mysql2::Error, with: :internal_server_error
  end

  def render_error(**kwargs)
    json = kwargs.slice(:status, :messages).compact

    render json: json, status: kwargs[:status]
  end

  def invalid_request(exception)
    render_error(status: 400, messages: [exception.message])
  end

  def unauthorized
    render_error(status: 401, messages: ["Unauthorized"])
  end

  def forbidden(exception)
    render_error(status: 403, messages: [exception.message])
  end

  def not_found(exception)
    message = exception.message
    message_without_database_information = message.split(" ").first(3).join(" ")

    render_error(status: 404, messages: [message_without_database_information])
  end

  def bad_gateway(exception)
    render_error(status: 502, messages: [exception.message])
  end

  def internal_server_error(exception)
    render_error(status: 500, messages: [exception.message])
  end

  def not_unique
    render_error(status: 400, messages: ["The record is not unique"])
  end
end
