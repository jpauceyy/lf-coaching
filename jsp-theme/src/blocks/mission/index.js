import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "mission" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-mis is-layout-flow wp-block-group-is-layout-flow" } );
		return (
			<section { ...blockProps }><InspectorControls><JspRepeaterPanel title="lf-mr (list)" items={ attributes.r1 } set={ ( v ) => setAttributes( { r1: v } ) } /></InspectorControls><Rich tag="h2" className="wp-block-heading lf-sr" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><div className="wp-block-group lf-mis-rows is-layout-flow wp-block-group-is-layout-flow">{ attributes.r1.map( ( item, i ) => { const setItem = ( p ) => setAttributes( { r1: setIn( attributes.r1, i, p ) } ); return <Fragment key={ i }><Rich tag="p" className="lf-mr wp-block-paragraph" value={ item.k1 } onChange={ ( v ) => setItem( { k1: v } ) } /></Fragment>; } ) }<div className="jsp-addrow"><Add label="Add item" onClick={ () => setAttributes( { r1: [ ...attributes.r1, JSON.parse( JSON.stringify( attributes.r1[ attributes.r1.length - 1 ] || {} ) ) ] } ) } /></div></div><Rich tag="p" className="lf-mis-note lf-rv wp-block-paragraph" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /></section>
		);
	},
	save: () => null,
} );
