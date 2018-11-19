$reporting_db_schema = File.join(Rails.root, 'reporting_db', 'structure.sql')

$reporting_db_config = YAML.load(
  ERB.new(
    File.read(
      File.join(Rails.root, 'config', 'reporting_db.yml')
    )
  ).result
)["reporting_db_#{Rails.env.to_s}"]
