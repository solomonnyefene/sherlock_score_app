module App
  class OwnersController < KmAuthenticatedController
    def update
      if params[:user_id]
        tracker.update_user(params[:user_id], owner_params)
      else
        tracker.update_group(params[:account_id], owner_params)
      end
    end

    private

      def owner
        @owner ||= User.find(params[:owner][:id])
      end

      def owner_params
        {
          owner_email: owner.email,
          owner_name: owner.name
        }
      end

      def tracker
        @tracker ||= Providers::Sherlock.new(current_product.api_key)
      end
  end
end
