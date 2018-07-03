module Instrumentation
  class ReportingDB
    def before_query(query); end
    def after_query(query)
      if query.context[:db]
        query.context[:db].close
      end
    end
  end
end
