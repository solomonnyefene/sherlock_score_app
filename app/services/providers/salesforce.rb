module Providers
  class Salesforce
    REVOKE_TOKEN = '//login.salesforce.com/services/oauth2/revoke'.freeze
    REFRESH_TOKEN = '//login.salesforce.com/services/oauth2/token'.freeze

    attr_reader :connection_authorization_id, :access_token, :refresh_token, :urls

    def initialize(connection_authorization_id:, access_token:, refresh_token:, urls:)
      @connection_authorization_id = connection_authorization_id
      @access_token = access_token
      @refresh_token = refresh_token
      @urls = urls.transform_values { |x| x[6..-1] }
    end

    def update_contact(id:, segments:, score:)
      update_object('Contact', id, {
        sherlock_segments__c: segments,
        sherlock_score__c: score,
      })
    end

    def update_account(id:, segments:, score:)
      update_object('Account', id, {
        sherlock_segments__c: segments,
        sherlock_score__c: score,
      })
    end

    def has_custom_field_permissions
      url = urls['tooling_rest'].sub('{version}', '42.0') + 'sobjects/CustomField'
      permissions = get(url)

      permissions.body.dig('objectDescribe', 'createable')
    end

    def create_fields
      # XXX: we don't actually need this, but we need to make a request to their REST API
      # which properly responds with a 401 when the access token is outdated. We then refresh prior
      # to making the request to create fields, which would have responded with a 500 if the access
      # token was invalid
      contacts_by_email('integrations@sherlockscore.com')

      url = urls['metadata'].sub('{version}', '42.0')

      body = %(
        <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <soapenv:Header>
            <urn:SessionHeader soapenv:mustUnderstand="0" xmlns:urn="http://soap.sforce.com/2006/04/metadata">
            <urn:sessionId>#{access_token}</urn:sessionId>
            </urn:SessionHeader>
          </soapenv:Header>
          <soapenv:Body>
            <createMetadata xmlns="http://soap.sforce.com/2006/04/metadata">
              <metadata xsi:type="CustomField">
                <fullName>Contact.sherlock_segments__c</fullName>
                <label>Sherlock Segments</label>
                <type>TextArea</type>
              </metadata>
              <metadata xsi:type="CustomField">
                <fullName>Contact.sherlock_score__c</fullName>
                <label>Sherlock Score</label>
                <type>Number</type>
                <precision>4</precision>
                <scale>1</scale>
              </metadata>
              <metadata xsi:type="CustomField">
                <fullName>Account.sherlock_segments__c</fullName>
                <label>Sherlock Segments</label>
                <type>TextArea</type>
              </metadata>
              <metadata xsi:type="CustomField">
                <fullName>Account.sherlock_score__c</fullName>
                <label>Sherlock Score</label>
                <type>Number</type>
                <precision>4</precision>
                <scale>1</scale>
              </metadata>
            </createMetadata>
          </soapenv:Body>
        </soapenv:Envelope>
      )

      post(url, body, {
        content_type: 'text/xml',
        soap_action: 'createMetadata'
      })
    end

    def update_profiles
      url = urls['metadata'].sub('{version}', '42.0')
      profiles.each_slice(10).map do |batch|
        profile_metadata = batch.map do |profile|
          %(
            <metadata xsi:type="Profile">
              <fullName>#{profile['FullName']}</fullName>
              <custom>false</custom>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Account.sherlock_segments__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Account.sherlock_score__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Contact.sherlock_segments__c</field>
              </fieldPermissions>
              <fieldPermissions>
                <readable>true</readable>
                <editable>false</editable>
                <field>Contact.sherlock_score__c</field>
              </fieldPermissions>
            </metadata>
          )
        end

        body = %(
          <soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
          <soapenv:Header>
            <urn:SessionHeader soapenv:mustUnderstand="0" xmlns:urn="http://soap.sforce.com/2006/04/metadata">
            <urn:sessionId>#{access_token}</urn:sessionId>
            </urn:SessionHeader>
          </soapenv:Header>
          <soapenv:Body>
            <updateMetadata xmlns="http://soap.sforce.com/2006/04/metadata">
              #{profile_metadata.join('')}
            </updateMetadata>
          </soapenv:Body>
          </soapenv:Envelope>
        )

        response = post(url, body, {
          content_type: 'text/xml',
          soap_action: 'update'
        })

        yield response if block_given?

        response
      end
    end

    def contacts_by_email(email)
      query("SELECT Id FROM Contact WHERE Email = '#{email}'")
    end

    def accounts_by_group_id(group_id)
      query("SELECT Id FROM Account WHERE AccountNumber = '#{group_id}'")
    end

    private

    def profiles
      # note: not all Salesforce users have access to the FullName field here, and it's
      # not possible to update profile by id; you can only update by fullName (!?)
      response = query("SELECT Id, FullName FROM Profile", version: '34.0')
      if response.success?
        body['records']
      else
        log("Salesforce user can't access FullName field! unable to make Sherlock fields visible!", :warn)
        []
      end
    end

    def update_object(type, id, **attributes)
      url = urls['rest'].sub('{version}', '42.0') + "sobjects/#{type}/#{id}"

      patch(url, attributes.to_json, authorized_json_headers)
    end

    def query(soql, version: '42.0')
      url = urls['rest'].sub('{version}', version) + 'query'

      response = get(url, { q: soql }, authorized_json_headers)

      unless response.success?
        log("query error for ##{connection_authorization_id}: #{response.body.to_json}", :warn)
      end

      response
    end

    private

    def connection_authorization
      @connection_authorization ||= ConnectionAuthorization.find(connection_authorization_id)
    end

    def revoke_access_token
      post(REVOKE_TOKEN, {
        token: access_token
      }, { content_type: 'application/x-www-form-urlencoded' })
    end

    def refresh_access_token
      response = post(REFRESH_TOKEN, {
        grant_type: 'refresh_token',
        client_id: ENV['SALESFORCE_KEY'],
        client_secret: ENV['SALESFORCE_SECRET'],
        refresh_token: refresh_token
      })

      @access_token = response.body['access_token']

      credentials = connection_authorization.credentials
      connection_authorization.update(credentials: credentials.merge(access_token: @access_token))
    end

    def authorized_json_headers
      { content_type: 'application/json', authorization: "OAuth #{access_token}" }
    end

    def log(message, level = :info)
      Rails.logger.send(level, "SalesforceApi: #{message}")
    end

    def get(path, params = {}, headers = {})
      request(:get, path, params, headers)
    end

    def post(path, params = {}, headers = {})
      request(:post, path, params, headers)
    end

    def patch(path, params = {}, headers = {})
      request(:patch, path, params, headers)
    end

    def request(method, path, params = {}, headers = {}, retries = 0)
      response = connection.send(method) do |request|
        request.path = path
        request.headers['Content-Type'] = headers[:content_type]
        request.headers['SOAPAction'] = headers[:soap_action]
        request.headers['Authorization'] = headers[:authorization] unless headers[:authorization].nil?
        request.headers['Accept'] = 'application/json'
        request.headers.merge(headers)
        request.body = params
        request.params = params if method == :get
      end

      if response.status == 401
        raise 'cannot refresh access token' unless retries < 3

        # If a user just doesn't have permission we'll be stuck
        # a loop forever...
        log("Access token outdated, brah. Refreshing token and retrying request.")
        refresh_access_token
        headers = headers.merge(authorization: "OAuth #{access_token}")
        request(method, path, params, headers, retries + 1)
      else
        response
      end
    rescue Faraday::ParsingError => e
      log("#{method.to_s.upcase} #{path}: #{e}", :error)

      raise
    end

    def connection
      @connection ||= Faraday.new(url: 'https:') do |conn|
        conn.request :url_encoded
        conn.request :json
        conn.response :xml,  :content_type => /\bxml$/
        conn.response :json, :content_type => /\bjson$/
        conn.use FaradayMiddleware::Mashify
        if ENV.key?('REQUEST_DEBUG')
          conn.response :logger, ::Logger.new(STDOUT), bodies: true
        end
        conn.adapter Faraday.default_adapter
      end
    end
  end
end
