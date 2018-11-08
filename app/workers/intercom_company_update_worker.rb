# This worker updates a company's score in Intercom.  If the response from Intercom
# is a 429 (too many requests), the headers are parsed for a time when the rate
# limit will be reset, and the worker is rescheduled to try then.  Intercom will
# return the following headers with the API response:
#   - X-RateLimit-Limit: 180
#   - X-RateLimit-Remaining: 0
#   - X-RateLimit-Reset: 1396447320
class IntercomCompanyUpdateWorker
  include Sidekiq::Worker

  TOO_MANY_REQUESTS = 429

  attr_reader :connection_authorization_id

  def perform(connection_authorization_id, group)
    log([
      'msg="Sending update to Intercom."',
      "connection_authorization_id=#{connection_authorization_id}",
      "group=#{group.to_json}"
    ].join(' '), :info)

    auth = ConnectionAuthorization.find(connection_authorization_id)
    api = Providers::Intercom.new(auth.credentials['access_token'])
    response = api.update_company(group)

    if response.status == TOO_MANY_REQUESTS
      reset_at = response.headers['x-ratelimit-reset'].to_i
      reset_in = (reset_at - Time.now.to_i).seconds.from_now

      log([
        'msg="Rate limit exceeded. Rescheduling."',
        "status=#{response.status}",
        "limit=#{response.headers['x-ratelimit-limit']}",
        "remaining=#{response.headers['x-ratelimit-remaining']}",
        "reset=#{response.headers['x-ratelimit-reset']}",
        "body=#{response.body.to_json}"
      ].join(' '))

      IntercomCompanyUpdateWorker.perform_at(
        reset_in.to_f, connection_authorization_id, group
      )
    elsif !response.success?
      log([
        'msg="Unable to update intercom company."',
        "status=#{response.status}",
        "body=#{response.body.to_json}"
      ].join(' '), :info)
    else
      log([
        'msg="Successful update with intercom."',
        "connection_authorization_id=#{connection_authorization_id}",
        "status=#{response.status}",
        "body=#{response.body.to_json}"
      ].join(' '), :info)
    end
  end

  private

  def log(message, level = :error)
    logger.send(level, "#{self.class}: #{message}")
  end
end
