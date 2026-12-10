import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "hero" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-hero-wrap is-layout-flow wp-block-group-is-layout-flow", id: "top" } );
		return (
			<section { ...blockProps }><div className="wp-block-group lf-hero is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-hero-img is-layout-flow wp-block-group-is-layout-flow"><figure className="wp-block-video"><JspVideo controls="" video={ attributes.f1 } poster={ attributes.f2 } onVideo={ ( v ) => setAttributes( { f1: v } ) } onPoster={ ( v ) => setAttributes( { f2: v } ) } /></figure></div><div className="wp-block-group lf-hero-in is-layout-flow wp-block-group-is-layout-flow"><Rich tag="h1" className="wp-block-heading lf-disp lf-h1" value={ attributes.f3 } onChange={ ( v ) => setAttributes( { f3: v } ) } /><div className="wp-block-group lf-hero-aside is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="wp-block-paragraph" value={ attributes.f4 } onChange={ ( v ) => setAttributes( { f4: v } ) } /><div className="wp-block-buttons is-layout-flex wp-block-buttons-is-layout-flex"><div className="wp-block-button"><JspLink className="wp-block-button__link wp-element-button" label={ attributes.f5 } url={ attributes.f6 } onLabel={ ( v ) => setAttributes( { f5: v } ) } onUrl={ ( v ) => setAttributes( { f6: v } ) } /></div></div></div></div></div></section>
		);
	},
	save: () => null,
} );
