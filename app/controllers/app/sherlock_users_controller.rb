module App
  class SherlockUsersController < KmAuthenticatedController
    private

      def users
        @users ||= current_account.users
      end
      helper_method :users
  end
end
