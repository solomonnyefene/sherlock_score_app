module App
  class ActiveUsersController < KmAuthenticatedController
    load_resource :score, parent: true

    def show
      authorize! :read, @score
    end
  end
end
