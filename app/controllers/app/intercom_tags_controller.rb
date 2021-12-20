class App::IntercomTagsController < KmAuthenticatedController
    load_resource :product, parent: true
    def index 
        intercom_auth = @product.connection_authorizations.includes(:connections).where(connections: { active: true }, integration: "intercom").last
        credentials = intercom_auth&.credentials || {}
        token = credentials["access_token"]
        if token.blank?
        render json: {errors: "You need to connect to Intercom"}, status: :not_found
        else
            api = Providers::Intercom.new(token)
        data = api.get_all_tags.body
        render json: {
              connection_authorization_id: intercom_auth.id,
              tags: data['tags'].map { |t| t.to_hash.slice("id", "name") },
            }
        end
    end

    def create
        tag_name = params[:tag_name]
        intercom_auth = @product.connection_authorizations.includes(:connections).where(connections: { active: true }, integration: "intercom").last
        if intercom_auth.present?
            credentials = intercom_auth&.credentials || {}
            token = credentials["access_token"]
            api = Providers::Intercom.new(token)
            response = api.create_tag(tag_name)
            if response.status == 200
                data = api.get_all_tags.body
                render json: {
                    connection_authorization_id: intercom_auth.id,
                    tags: data['tags'].map { |t| t.to_hash.slice("id", "name") },
                    new_tag: response.body
                    }, status: :ok
            else
                render json: {
                    errors: "Tag Creation Failed"
                    },
                    status: :bad_request
            end
        else
            render json: {
                    errors: "Intercom Connection Required"
                    },
                    status: :bad_request
        end
    end
end
