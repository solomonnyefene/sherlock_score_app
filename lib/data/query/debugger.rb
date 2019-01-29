module Query
  class Debugger
    SLOW_QUERY_THRESHOLD = 0.1
    VERY_SLOW_QUERY_THRESHOLD = 1.0

    def initialize(sql, args, start_time, failed)
      @sql = sql
      @args = args
      @start_time = start_time
      @failed = failed
    end

    def summary
      elapsed = Time.now - @start_time

      color, background = colors(elapsed)

      summary = @failed ? 'FAILED' : "#{elapsed.round(3)}s"

      pretty_summary = summary.rjust(6).colorize(color: color, background: background)

      "[#{pretty_summary}] #{interpolated_args.yellow}"
    end

    def colors(elapsed)
      if @failed || elapsed >= VERY_SLOW_QUERY_THRESHOLD
        %i[white red]
      elsif elapsed >= SLOW_QUERY_THRESHOLD
        %i[red default]
      else
        %i[green default]
      end
    end

    def interpolated_args
      @interpolated_args ||= begin
        sql = @sql.dup
        args = @args.dup
        sql.sub!('?', escape(args.shift)) until args.empty?
        sql
      end
    end

    private

    def escape(arg)
      if arg.is_a?(Integer) || arg.is_a?(Float) || arg =~ /^[0-9]+(\.[0-9]+)?$/
        arg.to_s
      else
        "\"#{arg.sub('"', '\"')}\""
      end
    end
  end
end
