module Intercom
  # Private: The foundation of the views we use to generate the
  #          components for Intercom Inbox.
  #
  #          Rather than write the JSON by hand, we can create
  #          objects representing the different components and
  #          build our responses from these composable elements.
  #
  #          This base class establishes the common interface
  #          for all other components to extend.
  #
  #          All objects need to have a `#render` method.
  class Base
    def render
      raise 'Not Implemented'
    end
  end

  class InvalidType < StandardError; end
end
