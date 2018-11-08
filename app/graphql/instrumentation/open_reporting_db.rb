module Instrumentation
  class OpenReportingDB
    def instrument(_type, field)
      return field if field.metadata[:reporting_db].blank?

      resolve_proc = authorization_proc(field)

      # Return a copy of `field`, with a new resolve proc
      field.redefine do
        resolve(resolve_proc)
      end
    end

  private

    def authorization_proc(field)
      reporting_db = field.metadata[:reporting_db]
      original_resolve_proc = field.resolve_proc

      -> (obj, args, ctx) {
        db = reporting_db.call(obj, args, ctx)

        product = ctx[:score].product

        conn = ReportingDB::Connection.new(db, product.timezone)

        ctx[:db] = conn

        original_resolve_proc.call(obj, args, ctx)
      }
    end
  end
end
