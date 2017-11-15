module Oauth
  class Base
    attr_reader :request, :params, :user, :product

    def initialize(request, params, user)
      @request = request
      @params = params
      @user = user
      @product = user.products.first # Products need to be sessionized.
    end

    def request_token
      raise NotImplementedError
    end

    def connection
      raise NotImplementedError
    end

    def update_connection(_access_token)
      raise NotImplementedError
    end
  end
end
