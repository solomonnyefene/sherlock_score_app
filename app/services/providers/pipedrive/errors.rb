module Providers
  module Pipedrive
    module Errors
      def error_class_by_status_code(status_code)
        group = (status_code / 100).floor
        case group
        when 4
          return PipedriveRetryableError if status_code == 429
          return PipedriveError
        when 5
          return PipedriveRetryableError
        else
          return nil
        end
      end

      class PipedriveError < StandardError
        attr_accessor :message, :info

        def initialize(message, info)
          self.message = message
          self.info = info
        end
      end

      class PipedriveRetryableError < PipedriveError
        retryable = true
      end
    end
  end
end
