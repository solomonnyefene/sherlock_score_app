$app_db_config = YAML.load(
  ERB.new(
    File.read(
      File.join(Rails.root, 'config', 'database.yml')
    )
  ).result
)[Rails.env.to_s]
