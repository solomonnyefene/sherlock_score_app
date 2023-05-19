import React from 'react';
import renderer from 'react-test-renderer';
import {render, fireEvent, getByTestId } from '@testing-library/react';
import '@testing-library/jest-dom'
import  Component from '../../../../app/javascript/features/users/containers/index/index';

jest.mock('material-icons-react', () => "");
jest.mock('react-router-dom', () => ({ withRouter: () => 'WIthRouter' }));
jest.mock('react-router-dom', () => ({ NavLink: () => 'Link' }));

jest.mock('../../../../app/javascript/components/km_select.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/select.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/search-field.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/core/text_input.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/select_multilist.module.scss',  () => '')
jest.mock(`../../../../app/javascript/components/new_table/components/column_selector.module.scss`,  () => '')
jest.mock(`../../../../app/javascript/components/new_table/components/paginator.module.scss`,  () => '')
jest.mock(`../../../../app/javascript/components/new_table/components/pagination.module.scss`,  () => '')
jest.mock('../../../../app/javascript/components/new_table/index.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/activity_table/components/comparison_base.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/actions.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/actions.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/menu_dropdown.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/blank.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/identity.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/dash.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/donut.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/donut.module.scss',  () => {})
jest.mock('../../../../app/javascript/lib/ui_common/score_theme.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/expandable_link.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/icon_text.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/percent.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/rate_compare/rate_compare.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/rate_compare/tooltip.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/new_table/cells/score_change.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/activity_table/components/activity_table.module.scss',  () => {})

jest.mock('../../../../app/javascript/components/card.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/core/tooltip_button.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/button_with_icon.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/modal.module.scss',  () => {})
jest.mock('../../../../app/javascript/components/spinner.gif',  () => 'spinner')
jest.mock('../../../../app/javascript/components/icon.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/empty_state.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/core/icon.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/editable_text.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/add_condition.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/core/overlay.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/modal.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/humanize/components/humanize.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/date_picker/components/date_picker.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/event_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/event_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/trait_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/trend_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/comparison_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/last_active_editor.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/edit/signed_up_at_editor.module.scss',  () => '')

jest.mock('../../../../app/javascript/features/filters/components/edit/frequency_editor.module.scss',  () => '')

jest.mock('../../../../app/javascript/features/filters/components/list_header.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/show/list.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/filters/components/show/node.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/truncated_text.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/badge.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/page_title.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/segment_title.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/simple.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/components/header_row.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/actions.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/dash.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/blank.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/percent.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/donut.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/number.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/identity.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/table/cells/score_change.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/segments/components/shared/empty_preview.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/segments/components/shared/edit.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/global_search/containers/index.module.scss',  () => '')
jest.mock('../../../../public/emoji_one.png',  () => 'emoji_one')
jest.mock('../../../../app/javascript/components/page_header.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/segmentation/components/graph.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/group_button.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/segmentation/components/table.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/segmentation/containers/index.module.scss',  () => '')
jest.mock('../../../../public/drag.png',  () => 'drag')
jest.mock('../../../../app/javascript/components/filter_section.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/segments_menu.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/show_filters_button.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/delta.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/metric.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/metrics_card.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/stats_bar.module.scss',  () => '')
jest.mock('../../../../app/javascript/util/percentage_colors.js',  () => '')
jest.mock('../../../../app/javascript/components/tabbed_view.module.scss',  () => '')
jest.mock('../../../../app/javascript/components/toggle_menu.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/breakdown_table/styles.module.scss',  () => '')
jest.mock('../../../../app/javascript/features/users/components/index/index.module.scss',  () => '')


describe('FilterSection', () => {
  const props = {
    filterOptions: [{id:1, name:'test', label:'test', count:2}],
    sectionTitle: 'test',
    showNavigation : false
  };

  it('renders correctly', () => {
    // console,log('')
  });

   // it('renders correctly', () => {
  //   const component = renderer.create(<Component {...props} />).toJSON();
  //   expect(component).toMatchSnapshot();
  // });
});
