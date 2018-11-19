class ApplicationRecord < ActiveRecord::Base
  self.abstract_class = true

  establish_connection $app_db_config
end
