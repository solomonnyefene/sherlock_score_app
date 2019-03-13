module Refreshers
  class GroupScore < Refreshers::Score
    def scope
      'group'
    end
  end
end
