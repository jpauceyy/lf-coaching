import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "apply" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-apply lf-section is-layout-flow wp-block-group-is-layout-flow", id: "apply" } );
		return (
			<section { ...blockProps }><div className="wp-block-group is-layout-flow wp-block-group-is-layout-flow"><Rich tag="h2" className="wp-block-heading lf-disp lf-rv" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /><Rich tag="p" className="lf-apply-intro lf-rv wp-block-paragraph" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /><div className="jsp-embed"><ServerSideRender block="jsp/bmi-calculator" /></div></div><div className="wp-block-group lf-apply-form lf-rv is-layout-flow wp-block-group-is-layout-flow"><div className="jsp-embed"><ServerSideRender block="jsp/application-form" /></div></div></section>
		);
	},
	save: () => null,
} );
