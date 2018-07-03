class ScoreAppRailsSchema < GraphQL::Schema
  instrument(:query, Instrumentation::ReportingDB.new)

  mutation(Types::MutationType)
  query(Types::QueryType)
end
