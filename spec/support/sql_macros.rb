module SQLMacros
  def normalize_sql(sql)
    sql.squish.gsub('( ', '(').gsub(' )', ')').gsub(' ,', ',')
  end
end
