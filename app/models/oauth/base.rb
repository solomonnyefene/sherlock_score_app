module Oauth
  class Base
    attr_reader :request, :params, :user, :product

    def initialize(request, params, user)
      @request = request
      @params = params
      @user = user
    end

    def request_token
      raise NotImplementedError
    end

    def authorization
      raise NotImplementedError
    end

    def update_authorization(_access_token)
      raise NotImplementedError
    end
  end
end
