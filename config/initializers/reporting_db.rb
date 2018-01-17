$reporting_db = Mysql2::Client.new(
  host: ENV['CLEARDB_HOST'] || "127.0.0.1",
  username: ENV['CLEARDB_USERNAME'] || "root",
  password: ENV['CLEARDB_PASSWORD'] || nil,
  database: ENV['CLEARDB_DATABASE'] || "score_data",
  reconnect: true,
  read_timeout: 10,
  connect_timeout: 10,
  flags: Mysql2::Client::FOUND_ROWS | Mysql2::Client::MULTI_STATEMENTS
)
