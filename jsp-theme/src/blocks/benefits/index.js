import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "benefits" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-ben is-style-red is-layout-flow wp-block-group-is-layout-flow", id: "benefits" } );
		return (
			<section { ...blockProps }><InspectorControls><JspRepeaterPanel title="li (list)" items={ attributes.r1 } set={ ( v ) => setAttributes( { r1: v } ) } /></InspectorControls><Rich tag="h2" className="wp-block-heading lf-disp lf-rv" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><ol className="wp-block-list lf-ben-list lf-rv">{ attributes.r1.map( ( item, i ) => { const setItem = ( p ) => setAttributes( { r1: setIn( attributes.r1, i, p ) } ); return <Fragment key={ i }><Rich tag="li" value={ item.k1 } onChange={ ( v ) => setItem( { k1: v } ) } /></Fragment>; } ) }<div className="jsp-addrow"><Add label="Add item" onClick={ () => setAttributes( { r1: [ ...attributes.r1, JSON.parse( JSON.stringify( attributes.r1[ attributes.r1.length - 1 ] || {} ) ) ] } ) } /></div></ol><div className="wp-block-group lf-ben-scene is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lab lf-ben-cap wp-block-paragraph" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /></div></section>
		);
	},
	save: () => null,
} );
