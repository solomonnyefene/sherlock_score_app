import React, { Component } from 'react';
import PropTypes from 'prop-types';
import classnames from 'classnames';
import noop from 'lodash/noop';
import AutosizeInput from 'react-input-autosize';
import TruncatedText from './truncated_text';
 
import { Badges } from './badges';
import Icon from './core/icon';
import styles from './page_title.module.scss';
import { unset } from 'lodash';
 
class PageTitle extends Component {
 static propTypes = {
   value: PropTypes.string,
   onEnter: PropTypes.func,
   onChange: PropTypes.func,
   editable: PropTypes.bool,
   clickable: PropTypes.bool,
   small: PropTypes.bool,
   badges: PropTypes.arrayOf(
     PropTypes.shape({
       text: PropTypes.string.isRequired,
       type: PropTypes.string,
       style: PropTypes.object,
       className: PropTypes.string
     })
   )
 };
 
 static defaultProps = {
   value: '',
   onEnter: noop,
   onChange: noop,
   editable: false,
   clickable: false,
   small: false,
   badges: []
 };
 
 constructor(props) {
   super(props);
   this.state = {
     action:null
   }
   this.inputRef = React.createRef();
 
 }
 
 onKeyPress = e => {
   if (e.key === 'Enter') {
     e.target.blur();
     this.props.onEnter(this.props.value);
     e.preventDefault();
   }
 };
 onMouseOver = value => {
   this.setState({ action: value })
 }
 
 onMouseOut = () => {
   this.setState({ action: null})
 }
 
 onClickEdit = () => {
   this.inputRef.current.focus();
 };
 
 updateValue = text => {
   this.props.onChange(text);
 };
 
 renderInput = () => {
   const { small, editable, clickable, value } = this.props;
   const {action} = this.state;
 
   const style = {
     fontSize: parseInt(styles.inputFontSize),
   };
 
   const inputStyle = {
      maxWidth: value === action? '600px': '25vw',
      textOverflow: value === action? 'clip' : 'ellipsis'
   }
    const inputClasses = classnames(styles.title, {
     [styles.small]: small,
     [styles.clickable]: clickable,
     [styles.editable]: editable,
   });
 
   return (
     <div data-testid="inputs-wrap" >
       <AutosizeInput
       value={value}
       style={style}
       className={inputClasses}
       ref={this.inputRef}
       disabled={!editable}
       onMouseOver={() => this.onMouseOver(value)}
       onMouseOut={()=>this.onMouseOut()}
       inputStyle={inputStyle}
       placeholder={this.props.placeholder}
       onKeyPress={this.onKeyPress}
       onChange={event => this.updateValue(event.target.value)}
     />
     </div>
   );
 };
 
 renderEdit = () => {
   const { editable } = this.props;
 
   if (!editable) {
     return null;
   }
 
   return (
     <div className={styles.edit} onClick={this.onClickEdit}>
       <Icon icon={Icon.EDIT} />
     </div>
   );
 };
 
 render() {
   const { badges, editable } = this.props;
 
   const hasBadges = Boolean(badges.length);
 
   return (
     <div className={styles.container}>
       {this.renderInput()}
       {(editable || hasBadges) && (
         <div data-testid="inputs-wrap" className={styles.extraContainer}>
           {this.renderEdit()}
           <Badges data={badges} />
         </div>
       )}
     </div>
   );
 }
}
 
export default PageTitle;