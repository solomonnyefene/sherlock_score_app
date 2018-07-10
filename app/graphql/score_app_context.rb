class ScoreAppContext < GraphQL::Query::Context

  def viewer
    self[:current_user]
  end

  def set_score_by_id(id)
    self[:score] = Score.find(id) rescue nil
    raise GraphQL::ExecutionError, "Can't find Score." unless self[:score]
  end

  def score
    self[:score]
  end

  def init_db(reporting_database)
    self[:db] = ReportingDB::Connection.new(reporting_database)
  end

  def db
    self[:db]
  end
end
