import { dom } from '@fortawesome/fontawesome-svg-core';
import '../start_up/FontAwesome';
import './app.css';

// Support component names relative to this directory:
var componentRequireContext = require.context('components', true);
var ReactRailsUJS = require('react_ujs');
ReactRailsUJS.useContext(componentRequireContext);

dom.watch();
