class UsersController < AuthenticatedController
  load_resource

  def impersonate
    impersonate_user(@user)

    redirect_to root_path
  end
end
