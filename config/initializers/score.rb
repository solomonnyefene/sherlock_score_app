SCORE_DB = Mysql2::Client.new(ENV['CLEARDB_DATABASE_URL'] || { host: "localhost", username: "root", database: "score" })
