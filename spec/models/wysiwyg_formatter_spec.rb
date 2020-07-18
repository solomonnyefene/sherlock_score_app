require 'rails_helper'

RSpec.describe WysiwygFormatter do
  let(:content) do
    {
      'blocks' => [
        {
          'key' => 'bok04',
          'text' => 'This is a bold, underlined, italic.',
          'type' => 'unstyled',
          'depth' => 0,
          'inlineStyleRanges' => [
            { 'offset' => 10, 'length' => 4, 'style' => 'BOLD' },
            { 'offset' => 16, 'length' => 10, 'style' => 'UNDERLINE' },
            { 'offset' => 28, 'length' => 6, 'style' => 'ITALIC' }
          ],
          'entityRanges' => [],
          'data' => {}
        },
        {
          'key' => '9te8j',
          'text' => 'Linked',
          'type' => 'unstyled',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [{ 'offset' => 0, 'length' => 6, 'key' => 0 }],
          'data' => {}
        },
        {
          'key' => '2fqum',
          'text' => 'List',
          'type' => 'unordered-list-item',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [],
          'data' => {}
        },
        {
          'key' => '2v9un',
          'text' => 'Two',
          'type' => 'unordered-list-item',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [],
          'data' => {}
        },
        {
          'key' => '2hleu',
          'text' => 'Ordered',
          'type' => 'ordered-list-item',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [],
          'data' => {}
        },
        {
          'key' => 'bvi6j',
          'text' => 'And',
          'type' => 'ordered-list-item',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [],
          'data' => {}
        },
        {
          'key' => '24o0b',
          'text' => 'Hi {{prefix}}{{firstName}} {{ lastName | friend }}, welcome to {{company | Sherlock}}.',
          'type' => 'unstyled',
          'depth' => 0,
          'inlineStyleRanges' => [],
          'entityRanges' => [{ 'offset' => 3, 'length' => 9, 'key' => 1 }],
          'data' => {}
        }
      ],
      'entityMap' => {
        '0' => {
          'type' => 'LINK',
          'mutability' => 'MUTABLE',
          'data' => {
            'href' => 'https://google.com/', 'url' => 'https://google.com/'
          }
        },
        '1' => {
          'type' => 'EMAIL-DATA', 'mutability' => 'IMMUTABLE', 'data' => {}
        }
      }
    }
  end
  let(:instance) { described_class.new(content, params) }
  let(:params) { { firstName: 'Sally', lastName: 'Smith' } }

  describe '#to_html' do
    subject { instance.to_html }

    it 'returns HTML' do
      is_expected.to eq %(<div>This is a <span style="font-weight: bold;">bold</span>, <span style="text-decoration: underline;">underlined</span>, <span style="font-style: italic;">italic</span>.</div><div>\n<a href="https://google.com/" class="text-sherlockBlue underline">Linked</a></div><ul class="list-disc">\n<li>List</li>\n<li>Two</li>\n</ul><ol class="list-decimal">\n<li>Ordered</li>\n<li>And</li>\n</ol><div>Hi Sally Smith, welcome to Sherlock.</div>)
    end
  end
end
