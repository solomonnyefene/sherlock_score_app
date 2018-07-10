class Instrumentation::Score
  def instrument(_type, field)
    return field if field.metadata[:score].blank?

    resolve_proc = authorization_proc(field)

    # Return a copy of `field`, with a new resolve proc
    field.redefine do
      resolve(resolve_proc)
    end
  end

private

  def authorization_proc(field)
    score = field.metadata[:score]
    arg = score[:by_arg]
    raise GraphQL::ExecutionError, "Missing Score Instrumentation argument `by_arg`." unless arg

    original_resolve_proc = field.resolve_proc

    -> (obj, args, ctx) {
      ctx[:score] = Score.find(args[arg]) rescue nil
      raise GraphQL::ExecutionError, "Can't find Score." unless ctx[:score]

      original_resolve_proc.call(obj, args, ctx)
    }
  end
end
