require 'anbt-sql-formatter/rule'
require 'anbt-sql-formatter/formatter'
require 'colorize'

# A SQL query debugger.
#
# The app respects the following environment variables:
# - DEBUGGER_ENABLED - enable the query debugger (defaults to 1 when RAILS_ENV=development)
# - DEBUGGER_PRETTY - pretty print SQL queries (not enabled by default)
# - DEBUGGER_THRESHOLD - only print queries that exceed this duration in seconds
#
module Query
  class Debugger
    SLOW_QUERY_THRESHOLD = 0.1
    VERY_SLOW_QUERY_THRESHOLD = 1.0

    THRESHOLD = ENV['DEBUGGER_THRESHOLD'].to_f
    PRETTY = ENV.key?('DEBUGGER_PRETTY')

    def self.disable(&_block)
      @enabled = false
      yield
    ensure
      @enabled = true
    end

    def self.enabled?
      !defined?(@enabled) || @enabled
    end

    def initialize(sql, args, start_time, failed)
      @sql = sql
      @args = args
      @start_time = start_time
      @failed = failed
    end

    def print_summary
      elapsed = Time.now - @start_time

      return unless self.class.enabled? && elapsed >= THRESHOLD

      color, background = colors(elapsed)

      summary = @failed ? 'FAILED' : "#{elapsed.round(3)}s"

      pretty_summary = summary.rjust(6).colorize(color: color, background: background)

      puts "[#{pretty_summary}] #{pretty_sql.yellow}"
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

    def pretty_sql
      @pretty_sql ||= if PRETTY && sql_with_interpolated_args.length > 200
                        formatter.format(sql_with_interpolated_args)
                      else
                        sql_with_interpolated_args
                      end
    end

    def formatter
      rule = AnbtSql::Rule.new
      rule.keyword = AnbtSql::Rule::KEYWORD_UPPER_CASE
      rule.in_values_num = AnbtSql::Rule::ONELINE_IN_VALUES_NUM
      rule.space_after_comma = true
      rule.indent_string = '  '
      rule.kw_plus1_indent_x_nl = []
      rule.kw_minus1_indent_nl_x_plus1_indent = [
        'FROM', 'LEFT JOIN', 'INNER JOIN', 'WHERE', 'HAVING', 'ORDER BY', 'GROUP BY'
      ]
      rule.kw_nl_x_plus1_indent = []
      rule.kw_multi_words = ['LEFT JOIN', 'INNER JOIN', 'ORDER BY', 'GROUP BY']
      rule.function_names.concat(%w[
        COUNT SUM AVG IF IFNULL CAST GROUP_CONCAT LOWER
      ])

      AnbtSql::Formatter.new(rule)
    end

    def sql_with_interpolated_args
      @sql_with_interpolated_args ||= begin
        sql = @sql.dup
        args = @args.dup
        sql.sub!('?', escape(args.shift)) until args.empty?
        sql
      end
    end

    def escape(arg)
      puts arg.inspect 
      if arg.is_a?(Integer) || arg.is_a?(Float) || arg =~ /^[0-9]+(\.[0-9]+)?$/
        arg.to_s
      elsif arg.nil?
        'NULL'
      elsif arg.is_a?(TrueClass)
        'TRUE'
      elsif arg.is_a?(FalseClass)
        'FALSE'
      else
        "\"#{arg.sub('"', '\"')}\""
      end
    end
  end
end
