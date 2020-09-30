require 'omniauth'

module OmniAuth
  module Strategies
    class Pipedrive < OmniAuth::Strategies::OAuth2
      option :name, "pipedrive"

      # WARNING This disabled CSRF checks. It's a necessary step to take in order to be
      # approved by Pipedrive as they expect users to be able to authenticate Pipedrive
      # from the Pipedrive marketplace, if a user is logged into both Pipedrive and Sherlock.
      # The user will not have the CSRF token tied to their session as they'll be navigating
      # from Pipedrive.
      option :provider_ignores_state, true

      args [:client_id, :client_secret]

      option :client_options, {
        site: 'https://api-proxy.pipedrive.com',
        authorize_url: 'https://oauth.pipedrive.com/oauth/authorize',
        token_url: 'https://oauth.pipedrive.com/oauth/token'
      }

      def request_phase
        super
      end

      def callback_phase
        # Omniauth hijacks the request if the path matches the callback path, regardless of the HTTP method.
        # And Pipedrive sends uninstall callbacks to the same path that it redirects users to after OAuth'ing.
        # We "take back the request" if the request is a DELETE request and schedule a worker to handle the uninstall.
        # It's somewhat a hack but it beats forking omniauth!
        if request.delete?
          params = JSON.parse(request.body.read)
          log(:info, "uninstall callback received from pipedrive - pipedrive_company_id=#{params[:company_id]} pipedrive_user_id=#{params[:user_id]} uninstall_timestamp=#{params[:timestamp]}")
          auth = if request.env["HTTP_AUTHORIZATION"].present?
                    request.env["HTTP_AUTHORIZATION"].split(' ').last
                 else
                    nil
                 end
          PipedriveUninstallCallbackWorker.perform_async(params.merge({ authorization: auth }))
          return [ 200, {}, [] ]
        else
          request.env['omniauth.origin'] = '/destinations/pipedrive'
          super
        end
      end

      def callback_url
        options[:redirect_uri] || (full_host + script_name + callback_path)
      end

      uid { raw_info['id'].to_s }

      credentials do
        hash = {"token" => access_token.token}
        hash["refresh_token"] = access_token.refresh_token if access_token.expires? && access_token.refresh_token
        hash["expires_at"] = access_token.expires_at if access_token.expires?
        hash["expires"] = access_token.expires?
        hash["token_type"] = access_token.params['token_type']
        hash["scope"] = access_token.params['scope']
        hash["api_domain"] = access_token.params['api_domain']
        hash
      end

      info do
        {
          name: raw_info['name'],
          email: raw_info['email']
        }
      end

      extra do
        raw_info
      end

      def raw_info
        @raw_info ||= access_token.get("/users/me").parsed["data"]
      end
    end
  end
end
