module Admin
  class UsersController < Admin::ApplicationController
    # To customize the behavior of this controller,
    # you can overwrite any of the RESTful actions. For example:
    #
    # def index
    #   super
    #   @resources = User.
    #     page(params[:page]).
    #     per(10)
    # end

    # Define a custom finder by overriding the `find_resource` method:
    # def find_resource(param)
    #   User.find_by!(slug: param)
    # end

    # disable 'new' link -- action is one of new, edit, show, destroy.
    def valid_action?(name, resource = resource_class)
      %w[new].exclude?(name.to_s) && super
    end

    def impersonate
      impersonate_user(User.find(params[:id]))

      redirect_to root_path
    end
  end
end
