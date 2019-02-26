module Providers
  module Salesforce
    class Api
      REVOKE_TOKEN = '//login.salesforce.com/services/oauth2/revoke'.freeze
      REFRESH_TOKEN = '//login.salesforce.com/services/oauth2/token'.freeze

      attr_reader :connection_authorization_id, :access_token, :refresh_token, :urls

      def initialize(connection_authorization_id:, access_token:, refresh_token:, urls:)
        @connection_authorization_id = connection_authorization_id
        @access_token = access_token
        @refresh_token = refresh_token
        @urls = urls.transform_values { |x| x[6..-1] }
      end

      def create_contact(email:, last_name:, segments:, score:)
        url = urls['rest'].sub('{version}', '42.0') + 'sobjects/Contact'

        # Construct the JSON string ourselves since Faraday and SF don't
        # get along when it comes to \r\n
        post(url, "{\"Email\":\"#{email}\",\"sherlock_segments__c\":\"#{segments.join('\r\n')}\",\"sherlock_score__c\":#{score}, \"LastName\": \"#{last_name}\"}", authorized_json_headers)
      end

      def update_contact(email:, segments:, score:)
        contacts = query_contacts_by_email(email)
        return if contacts.empty?

        contacts.each do |contact|
          url = urls['rest'].sub('{version}', '42.0') + 'sobjects/Contact/' + contact['Id']

          # Construct the JSON string ourselves since Faraday and SF don't
          # get along when it comes to \r\n
          patch(url, "{\"sherlock_segments__c\":\"#{segments.join('\r\n')}\",\"sherlock_score__c\":#{score}}", authorized_json_headers)
        end
      end

      def update_account(id:, score:)
        url = urls['rest'].sub('{version}', '42.0') + 'sobjects/Account/' + id

        # Construct the JSON string ourselves since Faraday and SF don't
        # get along when it comes to \r\n
        patch(url, "{\"sherlock_score__c\":#{score}}", authorized_json_headers)
      end

      def has_custom_field_permissions
        url = urls['tooling_rest'].sub('{version}', '42.0') + 'sobjects/CustomField'
        permissions = get(url)

        has_permissions = permissions.dig('objectDescribe', 'createable')
      end

      def create_fields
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

          post(url, body, {
            content_type: 'text/xml',
            soap_action: 'update'
          })
        end
      end

      private

      def profiles
        url = urls['tooling_rest'].sub('{version}', '34.0') + 'query'
        response = get(url, {
          q: "SELECT Id, FullName FROM Profile"
        }, authorized_json_headers)

        response['records']
      end

      def query_contacts_by_email(email)
        url = urls['rest'].sub('{version}', '42.0') + 'query'
        query = "SELECT id FROM Contact WHERE email = '#{email}'"

        response = get(url, {
          q: query
        }, authorized_json_headers)

        response['records']
      end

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

        connection_authorization.credentials = connection_authorization.credentials.merge({ access_token: response['access_token'] })
        connection_authorization.save

        @access_token = connection_authorization.credentials['access_token']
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

      def request(method, path, params = {}, headers = {})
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
          # If a user just doesn't have permission we'll be stuck
          # a loop forever...
          log("Access token outdated, brah. Refreshing token and retrying request.")
          refresh_access_token
          request(method, path, params, authorized_json_headers)
        else
          response.body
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
          #conn.response :logger, ::Logger.new(STDOUT), bodies: true
          conn.adapter Faraday.default_adapter
        end
      end

      def update_connection_authorization(response)
        connection_authorization.update(credentials: connection_authorization.credentials.merge({ access_token: response['access_token'] }))
      end
    end
  end
end
