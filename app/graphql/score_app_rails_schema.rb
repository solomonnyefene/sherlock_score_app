GraphQL::Field.accepts_definitions(
  score: GraphQL::Define.assign_metadata_key(:score),
  reporting_db: GraphQL::Define.assign_metadata_key(:reporting_db),
)

class ScoreAppRailsSchema < GraphQL::Schema
  instrument(:field, GraphQL::Guard.new(
    not_authorized: ->(type, field) { GraphQL::ExecutionError.new("Not authorized to access #{type}.#{field}") }
  ))
  instrument(:field, Instrumentation::OpenReportingDB.new)
  instrument(:query, Instrumentation::CloseReportingDB.new)
  instrument(:field, Instrumentation::Score.new)

  mutation(Types::MutationType)
  query(Queries::Root)
end
