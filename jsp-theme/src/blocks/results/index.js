import { registerBlockType } from '@wordpress/blocks';
import { useBlockProps, InspectorControls } from '@wordpress/block-editor';
import { RawHTML, Fragment } from '@wordpress/element';
import ServerSideRender from '@wordpress/server-side-render';
import { Rich, JspLink, JspUrlLink, JspImg, JspPhoto, Ctl, Add, setIn, JspRepeaterPanel, jspStatic, jspIcon, JspVideo } from '../_shared/ui';
import metadata from './block.json';

const STATIC = [];

registerBlockType( metadata.name, {
	icon: jspIcon( "results" ),
	edit: ( { attributes, setAttributes } ) => {
		const blockProps = useBlockProps( { className: "wp-block-group alignfull lf-res is-style-graphite lf-section is-layout-flow wp-block-group-is-layout-flow", id: "results" } );
		return (
			<section { ...blockProps }><div className="wp-block-group lf-res-top is-layout-flow wp-block-group-is-layout-flow"><Rich tag="h2" className="wp-block-heading lf-disp lf-rv" value={ attributes.f1 } onChange={ ( v ) => setAttributes( { f1: v } ) } /></div><div className="wp-block-group lf-slides is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-slide is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-metric is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lab" value={ attributes.f2 } onChange={ ( v ) => setAttributes( { f2: v } ) } /><Rich tag="p" className="lf-metric-n" value={ attributes.f3 } onChange={ ( v ) => setAttributes( { f3: v } ) } /><Rich tag="p" className="lf-lab" value={ attributes.f4 } onChange={ ( v ) => setAttributes( { f4: v } ) } /></div><blockquote className="wp-block-quote is-layout-flow wp-block-quote-is-layout-flow"><Rich tag="p" value={ attributes.f5 } onChange={ ( v ) => setAttributes( { f5: v } ) } /><Rich tag="cite" value={ attributes.f6 } onChange={ ( v ) => setAttributes( { f6: v } ) } /></blockquote></div><div className="wp-block-group lf-slide is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-metric is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lab" value={ attributes.f7 } onChange={ ( v ) => setAttributes( { f7: v } ) } /><Rich tag="p" className="lf-metric-n" value={ attributes.f8 } onChange={ ( v ) => setAttributes( { f8: v } ) } /><Rich tag="p" className="lf-lab" value={ attributes.f9 } onChange={ ( v ) => setAttributes( { f9: v } ) } /></div><blockquote className="wp-block-quote is-layout-flow wp-block-quote-is-layout-flow"><Rich tag="p" value={ attributes.f10 } onChange={ ( v ) => setAttributes( { f10: v } ) } /><Rich tag="cite" value={ attributes.f11 } onChange={ ( v ) => setAttributes( { f11: v } ) } /></blockquote></div><div className="wp-block-group lf-slide is-layout-flow wp-block-group-is-layout-flow"><div className="wp-block-group lf-metric is-layout-flow wp-block-group-is-layout-flow"><Rich tag="p" className="lf-lab" value={ attributes.f12 } onChange={ ( v ) => setAttributes( { f12: v } ) } /><Rich tag="p" className="lf-metric-n is-small" value={ attributes.f13 } onChange={ ( v ) => setAttributes( { f13: v } ) } /><Rich tag="p" className="lf-lab" value={ attributes.f14 } onChange={ ( v ) => setAttributes( { f14: v } ) } /></div><blockquote className="wp-block-quote is-layout-flow wp-block-quote-is-layout-flow"><Rich tag="p" value={ attributes.f15 } onChange={ ( v ) => setAttributes( { f15: v } ) } /><Rich tag="cite" value={ attributes.f16 } onChange={ ( v ) => setAttributes( { f16: v } ) } /></blockquote></div></div><Rich tag="p" className="lf-lab lf-src" value={ attributes.f17 } onChange={ ( v ) => setAttributes( { f17: v } ) } /></section>
		);
	},
	save: () => null,
} );
