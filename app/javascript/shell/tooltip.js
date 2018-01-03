import $ from 'jquery';

const WHITESPACE = 8; // in px

const Tooltip = function (position, data) {
  this.position = position || 'top';
  this.delayHide = data && data.delayHide;
  this.dimensions = {};
  this.targetOffset = {};

  this.update(data || {});

  this.$container = $('<div class="tooltip-container">');

  if (data && data.className) {
    this.$container.addClass(data.className);
  }

  this._setArrowPosition();
  this._buildOperators();
};

Tooltip.prototype.getContainer = function () {
  return this.$container;
};

Tooltip.prototype.keepOpenOnHover = function () {
  this.$container.hover(
    this.show.bind(this),
    this.hide.bind(this)
  );
};

Tooltip.prototype.update = function (data) {
  if (data.ignoreHover) {
    this._ignoreHover = true;
  }

  if (data.target) {
    this.setTarget(data.target);
  }

  if (data.positionTarget) {
    this.setPositionTarget(data.positionTarget);
  }

  if (data.targetOffset) {
    this.setTargetOffset(data.targetOffset);
  }

  if (data.body) {
    this.setBody(data.body);
  }

  if (data.header) {
    this.setHeader(data.header);
  }

  if (data.footer) {
    this.setFooter(data.footer);
  }
};

Tooltip.prototype.isInWindow = function () {
  var $window = $(window);
  var $container = this.$container.css({
    opacity: 0,
    display: 'block'
  });
  var rect = $container[0].getBoundingClientRect();
  $container.css({
    opacity: 1,
    display: 'none'
  });

  this.positionChecked = true;

  switch (this.position) {
    case 'top':
    case 'bottom':
      return rect.top >= 0 && rect.bottom <= $window.height();
    case 'left':
    case 'right':
      return rect.left >= 0 && rect.right <= $window.width();
  }
  return true;
};

Tooltip.prototype.setTarget = function (target) {
  if (this.$target) {
    this.$target.unbind('mouseenter mouseleave');
  }

  this.$target = $(target);

  if (!this._ignoreHover) {
    this.$target.hover(
      this.show.bind(this),
      this.hide.bind(this)
    );
  }
};

Tooltip.prototype.getTarget = function () {
  return this.$target;
};

Tooltip.prototype.setPositionTarget = function (positionTarget) {
  this.$positionTarget = $(positionTarget);
};

Tooltip.prototype.setTargetOffset = function (targetOffset) {
  this.targetOffset = targetOffset;
};

Tooltip.prototype.setBody = function (body) {
  this.$body = $('<div class="tooltip-body">').append(body);
  this.isRendered = false;
};

Tooltip.prototype.setHeader = function (header) {
  this.$header = $('<div class="tooltip-header">').append(header);
  this.isRendered = false;
};

Tooltip.prototype.setFooter = function (footer) {
  this.$footer = $('<div class="tooltip-footer">').append(footer);
  this.isRendered = false;
};

Tooltip.prototype._buildContent = function () {
  this.$container
    .append(this.$header)
    .append(this.$body)
    .append(this.$footer);
  this._buildArrow();
};

Tooltip.prototype._buildArrow = function () {
  this.$container.find('.tooltip-arrow').remove();
  this.$container.append('<span class="tooltip-arrow tooltip-arrow-' + this.arrowPosition + '">');
};

Tooltip.prototype._setArrowPosition = function () {
  switch (this.position) {
    case 'top':
      this.arrowPosition = 'bottom';
      break;
    case 'bottom':
      this.arrowPosition = 'top';
      break;
    case 'bottomLeft':
      this.arrowPosition = 'topright';
      break;
    case 'right':
      this.arrowPosition = 'left';
      break;
    case 'left':
      this.arrowPosition = 'right';
      break;
  }
};

Tooltip.prototype._buildOperators = function () {
  this.topPosition = {
    top: function (a, b) {
      return a - b - WHITESPACE;
    },
    right: function (a, b, offset) {
      return (a + offset.height / 2) - (b / 2);
    },
    bottom: function (a, b, offset) {
      return a + offset.height + WHITESPACE;
    },
    bottomLeft: function (a, b, offset) {
      return a + offset.height + WHITESPACE;
    },
    left: function (a, b, offset) {
      return (a + offset.height / 2) - (b / 2);
    }
  };

  this.leftPosition = {
    left: function (a, b) {
      return a - b - WHITESPACE;
    },
    bottom: function (a, b, offset) {
      return (a + offset.width / 2) - (b / 2);
    },
    bottomLeft: function (a, b, offset) {
      return a + offset.width - b;
    },
    right: function (a, b, offset) {
      return a + offset.width + WHITESPACE;
    },
    top: function (a, b, offset) {
      return (a + offset.width / 2) - (b / 2);
    }
  };
};

Tooltip.prototype._render = function () {
  this.$container.empty();

  this._buildContent();

  this.$container.css({ opacity: 0 });
  $('body').append(this.$container);

  this.dimensions.height = this.$container.height();
  this.dimensions.width = this.$container.width();

  this.$container.hide().css({ opacity: 1 });

  this.isRendered = true;
};

Tooltip.prototype._getPosition = function () {
  var $positionTarget = this.$positionTarget || this.$target,
      targetPosition = $positionTarget.offset(),
      targetDimensions = {
        height: $positionTarget.outerHeight(),
        width: $positionTarget.outerWidth()
      };

  if (this.targetOffset.top) {
    targetPosition.top += this.targetOffset.top;
  }

  if (this.targetOffset.left) {
    targetPosition.left += this.targetOffset.left;
  }

  this.$container.css({
    top: this.topPosition[this.position](
      targetPosition.top, this.dimensions.height, targetDimensions
    ),
    left: this.leftPosition[this.position](
      targetPosition.left, this.dimensions.width, targetDimensions
    )
  });
};

Tooltip.prototype.checkRender = function () {

  if (!this.isRendered) {
    this._render();
  }

  this._getPosition();

  if (!this.positionChecked && !this.isInWindow()) {
    this._invertPosition();
    this._getPosition();
  }
};

Tooltip.prototype._invertPosition = function () {
  var currentPosition = this.position;
  this.positionInverted = true;
  switch (currentPosition) {
    case 'left':
      this.position = 'right';
      break;
    case 'right':
      this.position = 'left';
      break;
    case 'top':
      this.position = 'bottom';
      break;
    case 'bottom':
      this.position = 'top';
      break;
  }
  this._setArrowPosition();
  this._buildArrow();
};

Tooltip.prototype.show = function () {
  this.checkRender();
  clearTimeout(this._hideDelay);
  this.$container.show();
};

Tooltip.prototype.fadeIn = function () {
  this.checkRender();
  this.$container.fadeIn();
};

Tooltip.prototype.fadeOut = function () {
  this.$container.fadeOut();
};

Tooltip.prototype.showAt = function (x, y) {
  if (!this.isRendered) {
    this._render();
  }

  var targetDimensions = {
    height: 0,
    width: 0
  };

  this.$container.css({
    top: this.topPosition[this.position](
      y, this.dimensions.height, targetDimensions
    ),
    left: this.leftPosition[this.position](
      x, this.dimensions.width, targetDimensions
    )
  });

  this.$container.show();
};

Tooltip.prototype.hide = function () {
  if (this.delayHide) {
    this._hideDelay = window.setTimeout(function () {
      this.$container.hide();
    }.bind(this), this.delayHide);
  } else {
    this.$container.hide();
  }
};

Tooltip.prototype.destroy = function () {
  window.clearInterval(this._hideDelay);
  this.$container.remove();
};

export default Tooltip;
