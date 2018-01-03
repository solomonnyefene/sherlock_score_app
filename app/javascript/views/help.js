import { clone, isFunction } from 'underscore';
import React from 'react';
import createReactClass from 'create-react-class'
import ReactDOM from 'react-dom';
import Icon from 'components/core/icon';
import Tooltip from 'shell/tooltip';

const Help = {};

Help.Tooltip = createReactClass({
  getInitialState: function () {
    var helpMessage = clone(Help.Messages[this.props.message]);

    if (isFunction(helpMessage.contents)) {
      helpMessage.contents = helpMessage.contents(this.props);
    }

    return helpMessage;
  },

  componentDidMount: function () {
    var icon = this.refs.icon,
        node = ReactDOM.findDOMNode(icon);

    if (icon) {
      this._tooltip = new Tooltip(this.props.direction || 'left', {
        target: node,
        body: this.state.contents
      });

      if (this.props.keepOpenOnHover) {
        this._tooltip.keepOpenOnHover();
        this._tooltip.delayHide = 250;
      }

      this._tooltip.getContainer().css({ width: '20em' });

      if (this.props.init) {
        this.props.init(this._tooltip, node);
      }
    }
  },

  getTooltip: function () {
    return this._tooltip;
  },

  render: function () {
    return (
      <Icon ref="icon" className="help-icon" icon={this.state.icon} />
    );
  }
});

Help.Messages = {
  certainty: {
    title: 'Certainty of Improvement',
    contents: 'This represents a measure of the statistical significance of the data collected so far in your experiment. Kissmetrics will determine a winner when "Certainty of Improvement" is greater than 95%.',
    icon: Icon.INFO
  },
  pathTotalPeopleFirst5: {
    title: 'Total People',
    contents: function (props) {
      return 'This is the number of people who did the starting event immediately followed by one of the ' + props.pathType + ' sequence in one of the paths below.';
    },
    icon: Icon.INFO
  },
  pathTotalPeopleLast5: {
    title: 'Total People',
    contents: function (props) {
      return 'This is the number of people who did the starting event, and then at some point did the same ' + props.pathType + ' sequence as one or more of the paths below. A person would be counted for each path they completed, meaning they could be counted more than once.';
    },
    icon: Icon.INFO
  },
  pathOverallConversionTime: {
    title: 'Overall Conversion Time',
    contents: 'This is the weighted average of time to convert for all paths.',
    icon: Icon.INFO
  },
  pathConversionTime: {
    title: 'Path Conversion Time',
    contents: 'This is the median time between the first occurrence of the starting event and the first occurrence of the conversion event within the date range of the report.',
    icon: Icon.INFO
  },
  creditCardCode: {
    title: 'Security Code',
    contents: 'The card security code is located on the back of MasterCard, Visa and Discover credit or debit cards and is typically a separate group of 3 digits to the right of the signature strip. On American Express cards, the card security code is a printed, not embossed, group of four digits on the front towards the right.',
    icon: Icon.INFO
  },
  engageViews: {
    title: 'Views',
    contents: 'Number of times an Engagement is shown to visitors.',
    icon: Icon.INFO
  },
  engageClick: {
    title: 'Clicks',
    contents: 'Number of clicks on your Engagement.',
    icon: Icon.INFO
  },
  engageDismissals: {
    title: 'Dismissals',
    contents: 'Number of times a visitor clicks to close an Engagement.',
    icon: Icon.INFO
  },
  engageConversions: {
    title: 'Conversions',
    contents: 'Number of times a visitor responds to an Engagement by completing the prompted action such as checking out or signing up. If you chose to A/B test your Engagement, you will see the % improvement.',
    icon: Icon.INFO
  },
  cttTriggerRules: {
    title: 'Tracking Rules',
    contents: 'A tracking rule is how you\'ve configured your event to track on your site such as a visit to a page, a click, or a form submission.',
    icon: Icon.INFO
  },
  eventUID: {
    title: 'Unique Event ID',
    contents: 'The unique event ID is used to identify events in your account. You can’t change these IDs, but you may need to reference them if you change your event display name to something else.',
    icon: Icon.INFO
  },
  eventName: {
    title: 'Event Display Name',
    contents: 'The event display name is the name that’s used in your reports. By default, the event display name is  the same as the unique event ID, but you can change the display name of your events if you want to customize what they are called in your reports.',
    icon: Icon.INFO
  },
  propertyUID: {
    title: 'Unique Property ID',
    contents: 'The unique property ID is used to identify events in your account. You can’t change these IDs, but you may need to reference them if you change your property display name to something else.',
    icon: Icon.INFO
  },
  propertyName: {
    title: 'Property Display Name',
    contents: 'The property display name is the name that’s used in your reports. By default, the property display name is  the same as the unique property ID, but you can change the display name of your properties if you want to customize what they are called in your reports.',
    icon: Icon.INFO
  },
  triggerEventName: {
    title: 'Event name',
    contents: 'Name events the way you want it to show up in the reports. For example:<br><br>Event name: Purchased<br>Property name: Purchased Amount<br>Property value: $100<br><br>Not sure what this means? <a class="tooltip-link" href="http://support.kissmetrics.com/article/show/how-to-name-and-structure-your-data" target="_blank">Read more here</a>',
    icon: Icon.HELP
  },
  eventManagerTriggers: {
    title: 'Tracking Rules',
    contents: 'Tracking Rules shows a list of rules that your team has setup to track events using Click To Track or the Event Manager. You can turn individual tracking rules OFF to pause data from tracking.',
    icon: Icon.INFO
  },
  eventManagerEvents: {
    title: 'Tracked Events',
    contents: 'Tracked Events shows a list of events that you can use in your reports. Tracked events can be generated from the Click to Track tool or by your development team when they setup Kissmetrics using the API. You can turn individual events OFF to hide them from your report data.',
    icon: Icon.INFO
  },
  eventManagerProperties: {
    title: 'Tracked Properties',
    contents: 'Tracked Properties shows a list of properties that you can use in your reports. Tracked properties can be generated from the Click to Track tool or by your development team when they setup Kissmetrics using the API. You can turn individual properties OFF to hide them from your report data.',
    icon: Icon.INFO
  },
  periodExactly: {
    title: 'Exactly',
    contents: 'Rolling 24-hour periods (exactly 1 day ago = 24-48 hours ago)',
    icon: Icon.HELP
  },
  periodMoreThan: {
    title: 'More than',
    contents: 'Rolling 24-hour periods (more than 2 days ago = more than 48 hours ago)',
    icon: Icon.HELP
  },
  periodLessThan: {
    title: 'Less than',
    contents: 'Rolling 24-hour periods (less than 2 days ago = less than 48 hours ago)',
    icon: Icon.HELP
  },
  periodToday: {
    title: 'Today',
    contents: 'Calendar day of today',
    icon: Icon.HELP
  },
  periodYesterday: {
    title: 'yesterday',
    contents: 'Calendar day of yesterday',
    icon: Icon.HELP
  },
  periodLastXDays: {
    title: 'Last x days',
    contents: 'Previous X calendar days, not including today',
    icon: Icon.HELP
  },
  periodFirstXDays: {
    title: 'First x days',
    contents: 'First X calendar days, after first seen',
    icon: Icon.HELP
  },
  archivedPopulations: {
    title: 'Archived Populations',
    contents: 'Archived populations are not automatically recalculated',
    icon: Icon.HELP
  },
  populationPeopleResults: {
    title: 'People Results',
    contents: 'This number may differ from number shown above due to technical reasons like aliasing',
    icon: Icon.INFO
  },
  populationInvalidPeriod: {
    title: 'Population Invalid Period',
    contents: 'You can only view between 1 - 365 days',
    icon: Icon.INFO
  }
};

export default Help;
