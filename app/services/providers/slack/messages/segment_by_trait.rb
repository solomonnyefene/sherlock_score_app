module Providers
  module Slack
    module Messages
      class SegmentByTrait < Base
        def message
          {
            text: 'segment by trait response'
          }
        end
      end
    end
  end
end
