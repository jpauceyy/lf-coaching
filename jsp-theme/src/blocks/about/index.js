import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "about" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-about lf-section is-layout-flow wp-block-group-is-layout-flow", id: "about" } );
		return (
			<section { ...blockProps }><InspectorControls><JspRepeaterPanel title="wp-block-paragraph (list)" items={ attributes.r1 } set={ ( v ) => setAttributes( { r1: v } ) } /></InspectorControls><div className="wp-block-group lf-portrait lf-rv is-layout-flow wp-block-group-is-layout-flow"><figure className="wp-block-image size-full"><JspImg value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><Rich tag="figcaption" className="wp-element-caption" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /></figure></div><div className="wp-block-group lf-about-c lf-rv is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lab wp-block-paragraph" value={ attributes.f3 } onChange={ ( v ) => setAttributes( { f3: v } ) } /><Rich tag="h2" className="wp-block-heading lf-disp" value={ attributes.f4 } onChange={ ( v ) => setAttributes( { f4: v } ) } /><Rich tag="p" className="lf-lead wp-block-paragraph" value={ attributes.f5 } onChange={ ( v ) => setAttributes( { f5: v } ) } />{ attributes.r1.map( ( item, i ) => { const setItem = ( p ) => setAttributes( { r1: setIn( attributes.r1, i, p ) } ); return <Fragment key={ i }><Rich tag="p" className="wp-block-paragraph" value={ item.k1 } onChange={ ( v ) => setItem( { k1: v } ) } /></Fragment>; } ) }<div className="jsp-addrow"><Add label="Add item" onClick={ () => setAttributes( { r1: [ ...attributes.r1, JSON.parse( JSON.stringify( attributes.r1[ attributes.r1.length - 1 ] || {} ) ) ] } ) } /></div><div className="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex"><div className="wp-block-button"><JspLink className="wp-block-button__link wp-element-button" label={ attributes.f6 } url={ attributes.f7 } onLabel={ ( v ) => setAttributes( { f6: v } ) } onUrl={ ( v ) => setAttributes( { f7: v } ) } /></div><div className="wp-block-button is-style-ghost"><JspLink className="wp-block-button__link wp-element-button" target="_blank" rel="noreferrer noopener" label={ attributes.f8 } url={ attributes.f9 } onLabel={ ( v ) => setAttributes( { f8: v } ) } onUrl={ ( v ) => setAttributes( { f9: v } ) } /></div></div></div></section>
		);
	},
	save: () => null,
} );
