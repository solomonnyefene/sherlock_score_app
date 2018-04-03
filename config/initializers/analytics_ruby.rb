Analytics = Segment::Analytics.new({
    write_key: '6SQGEvWiU5FLC8LxosK5tlDbW2rwTfzT',
    on_error: Proc.new { |status, msg| print msg }
})
