class MarketingController < ApplicationController
  SEGMENT_API_URL = 'https://api.segment.io'.freeze

  def home
    if user_signed_in?
      score = current_user.products&.first&.scores&.first
      destination = score ? "/scores/#{score.id}/dashboard" : '/scores/new'

      redirect_to destination
    else
      redirect_to new_user_session_path
    end
  end

  def connect_segment
    if !current_user || current_user.products.count == 0
      redirect_to root_path and return
    end

    @product = current_user.products.first
  end

  def connect_segment_success
    if !current_user || current_user.products.count == 0
      redirect_to root_path and return
    end

    @product = current_user.products.first
    @account = @product.account
    @account.update(integrated_segment: true)
    track_events
    redirect_to '/dashboard'
  end

  private

  def users
    @account.users
  end

  def track_events
    requests = users.map do |user|
      {
        type: 'track',
        userId: user.email,
        event: 'Connected to Segment'
      }
    end

    post('v1/batch', {
      batch: requests
    })
  end

  def post(path, params = {}, headers = {})
    req(:post, path, params, headers)
  end

  def req(method, path, params = {}, headers = {})
    response = connection.send(method) do |request|
      request.path = path
      request.headers.merge(headers)
      request.body = params
    end

    response.body
  rescue Faraday::ParsingError => e
    log("#{method.to_s.upcase} #{path}: #{e}", :error)

    raise
  end

  def connection
    @connection ||= Faraday.new(url: SEGMENT_API_URL) do |conn|
      conn.request :json
      conn.basic_auth(ENV['SEGMENT_WRITE_KEY'], '')
      conn.use FaradayMiddleware::Mashify
      conn.use Faraday::Response::ParseJson
      conn.adapter Faraday.default_adapter
    end
  end
end
