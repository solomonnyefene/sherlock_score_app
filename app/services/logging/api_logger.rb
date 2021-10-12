module Logging
    class ApiLogger
        def self.log(channel:, payload:,  score_id:, account_id:, direction: ,response_code:, response:)
            log = ApiLog.create(response_code: response_code, channel: channel, account_id: account_id, score_id: score_id, direction: direction,  payload: payload, response: response)
        end
    end
end