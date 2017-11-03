module Kissmetrics
  class QAPI
    class Error < StandardError; end
    class BadRequest < Error; end

    class RaiseHttpException < Faraday::Middleware
      DELIMITER = '; '.freeze

      def call(env)
        @app.call(env).on_complete do |response|
          error = if response[:body].is_a?(Hash) && response[:body][:messages]
                    response[:body][:messages].join(DELIMITER)
                  else
                    response[:body].to_s
                  end

          case response[:status].to_i
          when 400
            raise(Kissmetrics::QAPI::BadRequest, error)
          when 401...600
            raise(Kissmetrics::QAPI::Error, error)
          end
        end
      end
    end
  end
end
