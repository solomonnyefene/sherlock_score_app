require 'colorize'

module Query
  class Debugger
    SLOW_QUERY_THRESHOLD = 0.1
    VERY_SLOW_QUERY_THRESHOLD = 1.0

    DEBUGGER_THRESHOLD = ENV['DEBUGGER_THRESHOLD'].to_f

    def initialize(sql, args, start_time, failed)
      @sql = sql
      @args = args
      @start_time = start_time
      @failed = failed
    end

    def print_summary
      elapsed = Time.now - @start_time

      return unless elapsed >= DEBUGGER_THRESHOLD

      color, background = colors(elapsed)

      summary = @failed ? 'FAILED' : "#{elapsed.round(3)}s"

      pretty_summary = summary.rjust(6).colorize(color: color, background: background)

      puts "[#{pretty_summary}] #{interpolated_args.yellow}"
    end

    private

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

    def escape(arg)
      if arg.is_a?(Integer) || arg.is_a?(Float) || arg =~ /^[0-9]+(\.[0-9]+)?$/
        arg.to_s
      else
        "\"#{arg.sub('"', '\"')}\""
      end
    end
  end
end
