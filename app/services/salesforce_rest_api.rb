class SalesforceRestApi
  attr_reader :url, :access_token

  VERSION = '42.0'.freeze

  def initialize(url:, access_token:)
    @url = url.sub('{version}', VERSION)
    @access_token = access_token
  end

  def contacts_by_email(email)
    query("SELECT Id FROM Contact WHERE Email = '#{email}'")
  end

  def accounts_by_group_id(group_id)
    query("SELECT Id FROM Account WHERE AccountNumber = '#{group_id}'")
  end

  def update_contact(id:, segments:, score:)
    patch("sobjects/Contact/#{id}", {
      sherlock_segments__c: segments.join('\r\n'),
      sherlock_score__c: score,
    }.to_json, default_headers)
  end

  def update_account(id:, segments:, score:)
    patch("sobjects/Account/#{id}", {
      sherlock_segments__c: segments.join('\r\n'),
      sherlock_score__c: score,
    }.to_json, default_headers)
  end

  private

  def query(soql)
    get('query', { q: query }, default_headers)
  end

  def get(path, params = {}, headers = {})
    request(:get, url + path, params, headers)
  end

  def patch(path, params = {}, headers = {})
    request(:patch, url + path, params, headers)
  end

  def default_headers
    {
      content_type: 'application/json',
      authorization: "OAuth #{access_token}"
    }
  end

  def request(verb, path, params = {}, headers = {})
    connection.send(method) do |request|
      request.path = path
      request.headers['Content-Type'] = headers[:content_type]
      request.headers['SOAPAction'] = headers[:soap_action]
      request.headers['Authorization'] = headers[:authorization]
      request.headers['Accept'] = 'application/json'
      request.headers.merge(headers)
      request.body = params
      request.params = params if verb == :get
    end
  end

  def connection
    @connection ||= Faraday.new(url: 'https:') do |conn|
      conn.request :url_encoded
      conn.request :json
      conn.response :xml,  :content_type => /\bxml$/
      conn.response :json, :content_type => /\bjson$/
      conn.use FaradayMiddleware::Mashify
      conn.adapter Faraday.default_adapter
    end
  end
end
