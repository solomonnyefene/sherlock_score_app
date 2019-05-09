# The user score refresher is responsible for calculating and caching group scores
#
# See score.rb and user_scores.rb for more information.
#
module Refreshers
  class GroupScore < Refreshers::Score
    def scope
      'group'
    end
  end
end
