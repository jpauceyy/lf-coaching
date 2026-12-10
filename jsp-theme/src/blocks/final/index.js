import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "final" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-final is-layout-flow wp-block-group-is-layout-flow" } );
		return (
			<section { ...blockProps }><InspectorControls><JspRepeaterPanel title="li (list)" items={ attributes.r1 } set={ ( v ) => setAttributes( { r1: v } ) } /></InspectorControls><div className="wp-block-group lf-final-in is-layout-flow wp-block-group-is-layout-flow"><Rich tag="h2" className="wp-block-heading lf-disp lf-rv" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><div className="wp-block-group lf-final-row lf-rv is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="wp-block-paragraph" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /><div className="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex"><div className="wp-block-button"><JspLink className="wp-block-button__link wp-element-button" label={ attributes.f3 } url={ attributes.f4 } onLabel={ ( v ) => setAttributes( { f3: v } ) } onUrl={ ( v ) => setAttributes( { f4: v } ) } /></div><div className="wp-block-button is-style-ghost"><JspLink className="wp-block-button__link wp-element-button" label={ attributes.f5 } url={ attributes.f6 } onLabel={ ( v ) => setAttributes( { f5: v } ) } onUrl={ ( v ) => setAttributes( { f6: v } ) } /></div></div></div></div><div className="wp-block-group lf-marq is-layout-flow wp-block-group-is-layout-flow"><ul className="wp-block-list lf-marq-list">{ attributes.r1.map( ( item, i ) => { const setItem = ( p ) => setAttributes( { r1: setIn( attributes.r1, i, p ) } ); return <Fragment key={ i }><Rich tag="li" value={ item.k1 } onChange={ ( v ) => setItem( { k1: v } ) } /></Fragment>; } ) }<div className="jsp-addrow"><Add label="Add item" onClick={ () => setAttributes( { r1: [ ...attributes.r1, JSON.parse( JSON.stringify( attributes.r1[ attributes.r1.length - 1 ] || {} ) ) ] } ) } /></div></ul></div></section>
		);
	},
	save: () => null,
} );
