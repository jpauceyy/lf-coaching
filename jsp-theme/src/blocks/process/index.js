import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "process" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-proc lf-section is-layout-flow wp-block-group-is-layout-flow" } );
		return (
			<section { ...blockProps }><InspectorControls><JspRepeaterPanel title="lf-step (list)" items={ attributes.r1 } set={ ( v ) => setAttributes( { r1: v } ) } /></InspectorControls><div className="wp-block-group lf-proc-top is-layout-flow wp-block-group-is-layout-flow"><Rich tag="h2" className="wp-block-heading lf-disp lf-rv" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><Rich tag="p" className="lf-rv wp-block-paragraph" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /></div><div className="wp-block-group lf-steps is-layout-flow wp-block-group-is-layout-flow">{ attributes.r1.map( ( item, i ) => { const setItem = ( p ) => setAttributes( { r1: setIn( attributes.r1, i, p ) } ); return <Fragment key={ i }><div data-jsp-item="" className="wp-block-group lf-step is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-sn wp-block-paragraph" value={ item.k1 } onChange={ ( v ) => setItem( { k1: v } ) } /><Rich tag="h3" className="wp-block-heading" value={ item.k2 } onChange={ ( v ) => setItem( { k2: v } ) } /><Rich tag="p" className="wp-block-paragraph" value={ item.k3 } onChange={ ( v ) => setItem( { k3: v } ) } /><Ctl arr={ attributes.r1 } i={ i } set={ ( v ) => setAttributes( { r1: v } ) } /></div></Fragment>; } ) }<div className="jsp-addrow"><Add label="Add item" onClick={ () => setAttributes( { r1: [ ...attributes.r1, JSON.parse( JSON.stringify( attributes.r1[ attributes.r1.length - 1 ] || {} ) ) ] } ) } /></div></div></section>
		);
	},
	save: () => null,
} );
