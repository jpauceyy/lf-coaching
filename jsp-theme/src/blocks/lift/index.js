import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "lift" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-lift is-layout-flow wp-block-group-is-layout-flow" } );
		return (
			<section { ...blockProps }><div className="wp-block-group lf-lift-pin is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-lift-txt is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lift-k lf-split wp-block-paragraph" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><Rich tag="h2" className="wp-block-heading lf-disp lf-split" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /><Rich tag="p" className="lf-lift-sub wp-block-paragraph" value={ attributes.f3 } onChange={ ( v ) => setAttributes( { f3: v } ) } /></div></div></section>
		);
	},
	save: () => null,
} );
