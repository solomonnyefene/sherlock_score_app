module Tokenable
  extend ActiveSupport::Concern

  def from_jwt(token)
    ::JWT.decode(token.to_s, ENV['JWT_SECRET'], true, {
      algorithm: ENV['JWT_ALGORITHM'],
      iss: ENV['JWT_INCOMING_ISSUERS'],
      aud: ENV['JWT_INCOMING_AUDIENCE'],
      verify_iss: true,
      verify_aud: true
    }).first.deep_symbolize_keys
  end

  def to_jwt(payload)
    ::JWT.encode(payload, ENV['JWT_SECRET'], ENV['JWT_ALGORITHM'])
  end
end
