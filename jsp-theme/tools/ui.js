import { RichText, MediaUpload, MediaUploadCheck, URLInput } from '@wordpress/block-editor';
import { Button, Popover, PanelBody } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { SVG, Path } from '@wordpress/primitives';

const mk = ( d ) => (
	<SVG xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
		<Path d={ d } />
	</SVG>
);
const chevronUp = mk( 'M6.5 12.4 12 8l5.5 4.4-.9 1.2L12 10l-4.5 3.6-1-1.2z' );
const chevronDown = mk( 'M17.5 11.6 12 16l-5.5-4.4.9-1.2L12 14l4.5-3.6 1 1.2z' );
const trash = mk( 'M20 5h-5.7c0-1.3-1-2.3-2.3-2.3S9.7 3.7 9.7 5H4v2h1.5l.5 12c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2l.5-12H20V5zm-8-.3c.5 0 .8.3.8.8h-1.6c0-.5.3-.8.8-.8zM16.5 19l-.1.4H7.6l-.1-.4L7 7h10l-.5 12zM10 9v8h1.5V9H10zm2.5 0v8H14V9h-1.5z' );
const plus = mk( 'M11 12.5V17.5h1.5V12.5H17.5V11H12.5V6H11v5H6v1.5h5z' );
const upload = mk( 'M18 15v3H6v-3H4.5v3c0 .8.7 1.5 1.5 1.5h12c.8 0 1.5-.7 1.5-1.5v-3H18zM7.9 8.6l.9 1.1 2.5-2.1v7.9h1.4V7.6l2.5 2.1.9-1.1L12 5.5 7.9 8.6z' );
const link = mk( 'M15.6 7.2H14v1.5h1.6c2 0 3.7 1.7 3.7 3.7s-1.7 3.7-3.7 3.7H14v1.5h1.6c2.8 0 5.2-2.3 5.2-5.2 0-2.9-2.3-5.2-5.2-5.2zM4.7 12.4c0-2 1.7-3.7 3.7-3.7H10V7.2H8.4c-2.9 0-5.2 2.3-5.2 5.2 0 2.9 2.3 5.2 5.2 5.2H10v-1.5H8.4c-2 0-3.7-1.7-3.7-3.7zm4.6.9h5.3v-1.5H9.3v1.5z' );

export const setIn = ( a, i, p ) => a.map( ( x, k ) => ( k === i ? { ...x, ...p } : x ) );
export const removeAt = ( a, i ) => a.filter( ( _, k ) => k !== i );
export const moveBy = ( a, i, d ) => {
	const j = i + d;
	if ( j < 0 || j >= a.length ) return a;
	const c = [ ...a ];
	[ c[ i ], c[ j ] ] = [ c[ j ], c[ i ] ];
	return c;
};

/** Inline editable text. `plain` disables formatting. */
export function Rich( { tag = 'span', value, onChange, className, placeholder, plain, ...rest } ) {
	return (
		<RichText
			tagName={ tag }
			value={ value }
			onChange={ onChange }
			className={ className }
			placeholder={ placeholder || __( 'Type…', 'jsp-theme' ) }
			allowedFormats={ plain ? [] : [ 'core/bold', 'core/italic', 'core/link' ] }
			{ ...rest }
		/>
	);
}

/** Move up / down / delete controls for one repeater item (shown when the block is selected). */
export function Ctl( { arr, i, set } ) {
	return (
		<span className="jsp-ctl">
			<Button size="small" icon={ chevronUp } label={ __( 'Move up', 'jsp-theme' ) } title={ __( 'Move up', 'jsp-theme' ) } onClick={ () => set( moveBy( arr, i, -1 ) ) } />
			<Button size="small" icon={ chevronDown } label={ __( 'Move down', 'jsp-theme' ) } title={ __( 'Move down', 'jsp-theme' ) } onClick={ () => set( moveBy( arr, i, 1 ) ) } />
			<Button size="small" icon={ trash } isDestructive label={ __( 'Delete this item', 'jsp-theme' ) } title={ __( 'Delete this item', 'jsp-theme' ) } onClick={ () => set( removeAt( arr, i ) ) } />
		</span>
	);
}

export function Add( { onClick, label } ) {
	return (
		<Button className="jsp-add" variant="secondary" icon={ plus } onClick={ onClick }>
			{ label }
		</Button>
	);
}

/** Link label edited in place; the link icon opens a URL popover. */
export function LinkField( { label, url, onLabel, onUrl, linkClass, placeholder } ) {
	const [ open, setOpen ] = useState( false );
	return (
		<span className="jsp-lf">
			<a className={ linkClass } href={ url || '#' } onClick={ ( e ) => e.preventDefault() }>
				<Rich value={ label } onChange={ onLabel } plain placeholder={ placeholder || __( 'Button text', 'jsp-theme' ) } />
			</a>
			<Button className="jsp-linkbtn" icon={ link } label={ __( 'Edit link', 'jsp-theme' ) } title={ __( 'Edit link', 'jsp-theme' ) } onClick={ () => setOpen( ! open ) } />
			{ open && (
				<Popover onClose={ () => setOpen( false ) } focusOnMount="firstElement">
					<div style={ { padding: 8, width: 320 } }>
						<URLInput value={ url } onChange={ onUrl } />
					</div>
				</Popover>
			) }
		</span>
	);
}

/** Click-to-upload image slot. value = { id, url, alt }. `label` names what to upload; children = fallback caption. */
export function Img( { value, onChange, className, children, label } ) {
	const v = value || {};
	return (
		<MediaUploadCheck>
			<MediaUpload
				allowedTypes={ [ 'image' ] }
				value={ v.id }
				onSelect={ ( m ) => onChange( { id: m.id, url: m.url, alt: m.alt || '' } ) }
				render={ ( { open } ) => (
					<div className={ ( className || '' ) + ' jsp-imgslot jsp-host' + ( v.url ? ' has-image' : '' ) } onClick={ open } role="button" tabIndex={ 0 } title={ v.url ? __( 'Click to replace this image', 'jsp-theme' ) : __( 'Click to upload an image', 'jsp-theme' ) } onKeyDown={ ( e ) => ( e.key === 'Enter' ? open() : null ) }>
						{ v.url ? (
							<>
								<img src={ v.url } alt={ v.alt || '' } />
								<span className="jsp-replace">{ upload } { __( 'Click to replace image', 'jsp-theme' ) }</span>
							</>
						) : (
							<div className="jsp-upload">
								<span className="jsp-upload-btn">{ upload } { label || __( 'Upload image', 'jsp-theme' ) }</span>
								<small>{ __( 'Click here to choose an image from the Media Library or your computer.', 'jsp-theme' ) }</small>
								{ children && (
									<div className="jsp-upload-caption" onClick={ ( e ) => e.stopPropagation() }>
										<small>{ __( 'Placeholder text shown until an image is uploaded:', 'jsp-theme' ) }</small>
										{ children }
									</div>
								) }
							</div>
						) }
						{ v.url && (
							<span className="jsp-ctl">
								<Button size="small" icon={ trash } isDestructive label={ __( 'Remove image', 'jsp-theme' ) } title={ __( 'Remove image', 'jsp-theme' ) } onClick={ ( e ) => { e.stopPropagation(); onChange( {} ); } } />
							</span>
						) }
					</div>
				) }
			/>
		</MediaUploadCheck>
	);
}

/** Link edited in place: label is rich text, the link icon opens a URL popover. Extra props go on the <a>. */
export function JspLink( { label, url, onLabel, onUrl, ...rest } ) {
	const [ open, setOpen ] = useState( false );
	return (
		<span className="jsp-lf">
			<a { ...rest } href={ url || '#' } onClick={ ( e ) => e.preventDefault() }>
				<Rich value={ label } onChange={ onLabel } placeholder={ __( 'Button text', 'jsp-theme' ) } />
			</a>
			<Button className="jsp-linkbtn" icon={ link } label={ __( 'Edit link', 'jsp-theme' ) } title={ __( 'Edit link', 'jsp-theme' ) } onClick={ () => setOpen( ! open ) } />
			{ open && (
				<Popover onClose={ () => setOpen( false ) } focusOnMount="firstElement">
					<div style={ { padding: 8, width: 320 } }>
						<URLInput value={ url } onChange={ onUrl } />
					</div>
				</Popover>
			) }
		</span>
	);
}

const themeUrl = ( u ) => ( u && u.startsWith( 'THEME:' ) ? ( window.jspTheme || '' ) + u.slice( 6 ) : u );

/** Link that wraps other markup (icon + text): the URL is edited through the small link button. */
export function JspUrlLink( { url, onUrl, children, ...rest } ) {
	const [ open, setOpen ] = useState( false );
	return (
		<span className="jsp-lf jsp-lf-wrap">
			<a { ...rest } href={ url || '#' } onClick={ ( e ) => e.preventDefault() }>{ children }</a>
			<Button className="jsp-linkbtn" icon={ link } label={ __( 'Edit link', 'jsp-theme' ) } title={ __( 'Edit link', 'jsp-theme' ) } onClick={ () => setOpen( ! open ) } />
			{ open && (
				<Popover onClose={ () => setOpen( false ) } focusOnMount="firstElement">
					<div style={ { padding: 8, width: 320 } }>
						<URLInput value={ url } onChange={ onUrl } />
					</div>
				</Popover>
			) }
		</span>
	);
}

/** Theme icon/image that can be replaced from the Media Library. value = { id, url, alt }. */
export function JspImg( { value, onChange, ...rest } ) {
	const v = value || {};
	return (
		<MediaUploadCheck>
			<MediaUpload
				allowedTypes={ [ 'image' ] }
				value={ v.id }
				onSelect={ ( m ) => onChange( { id: m.id, url: m.url, alt: m.alt || v.alt || '' } ) }
				render={ ( { open } ) => (
					<span className="jsp-imgedit">
						<img { ...rest } src={ themeUrl( v.url ) } alt={ v.alt || '' } onClick={ open } title={ __( 'Click to replace this image', 'jsp-theme' ) } />
						<Button className="jsp-imgbtn" icon={ upload } label={ __( 'Replace image', 'jsp-theme' ) } title={ __( 'Replace image', 'jsp-theme' ) } onClick={ open } />
					</span>
				) }
			/>
		</MediaUploadCheck>
	);
}

/** Photo slot with a placeholder (children) shown until an image is uploaded. */
export function JspPhoto( { value, onChange, children } ) {
	const v = value || {};
	return (
		<MediaUploadCheck>
			<MediaUpload
				allowedTypes={ [ 'image' ] }
				value={ v.id }
				onSelect={ ( m ) => onChange( { id: m.id, url: m.url, alt: m.alt || '' } ) }
				render={ ( { open } ) => (
					<>
						{ v.url ? <img className="portrait-img" src={ v.url } alt={ v.alt || '' } /> : children }
						<span className="jsp-photo-ctl">
							<Button variant="primary" icon={ upload } onClick={ open }>{ v.url ? __( 'Replace photo', 'jsp-theme' ) : __( 'Upload photo', 'jsp-theme' ) }</Button>
							{ v.url && <Button isDestructive variant="secondary" icon={ trash } onClick={ () => onChange( {} ) }>{ __( 'Remove', 'jsp-theme' ) }</Button> }
						</span>
					</>
				) }
			/>
		</MediaUploadCheck>
	);
}

const plainText = ( s ) => String( s || '' ).replace( /<[^>]+>/g, '' ).replace( /&[a-z#0-9]+;/gi, ' ' ).replace( /\s+/g, ' ' ).trim();

/** Sidebar list for a repeating group: reorder, delete, add (duplicates the last item). */
export function JspRepeaterPanel( { title, items, set } ) {
	return (
		<PanelBody title={ title } initialOpen={ false }>
			{ items.map( ( it, i ) => {
				const label = plainText( Object.values( it ).find( ( v ) => typeof v === 'string' && plainText( v ) ) ) || __( 'Item', 'jsp-theme' );
				return (
					<div key={ i } className="jsp-repeater-row">
						<span className="jsp-repeater-label">{ i + 1 }. { label.slice( 0, 34 ) }</span>
						<Ctl arr={ items } i={ i } set={ set } />
					</div>
				);
			} ) }
			<Add label={ __( 'Add item', 'jsp-theme' ) } onClick={ () => set( [ ...items, JSON.parse( JSON.stringify( items[ items.length - 1 ] || {} ) ) ] ) } />
		</PanelBody>
	);
}

/** Static markup (SVG, video) with the theme URL filled in; no autoplay controls in the editor. */
export const jspStatic = ( s ) => s.replace( /THEME_URI/g, ( window.jspTheme || '' ).replace( /[/]$/, '' ) ).replace( /{YEAR}/g, String( new Date().getFullYear() ) ).replace( / controls(?==| |>)/, '' );

/** Block icons shown in the List View (layers) and inserter: one per section, brand red. */
const ICONS = {
	hero: 'M4 5h16v14H4V5zm1.5 1.5v11h13v-11h-13zM10 9l5 3-5 3V9z',
	lift: 'M3 10h2V8h2v8H5v-2H3v-4zm18 0h-2V8h-2v8h2v-2h2v-4zM7 11h10v2H7v-2z',
	mission: 'M6 3h2v18H6V3zm3 1h10l-2.5 4L19 12H9V4z',
	packages: 'M4 4h7v7H4V4zm9 0h7v7h-7V4zM4 13h7v7H4v-7zm9 0h7v7h-7v-7z',
	benefits: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z',
	method: 'M12 3 2 8l10 5 10-5-10-5zm0 12L4.5 11.3 2 12.5l10 5 10-5-2.5-1.2L12 15z',
	process: 'M4 11h12.2l-3.6-3.6L14 6l6 6-6 6-1.4-1.4 3.6-3.6H4v-2z',
	results: 'M5 19V9h3v10H5zm5.5 0V5h3v14h-3zM16 19v-7h3v7h-3z',
	about: 'M12 12a4 4 0 100-8 4 4 0 000 8zm0 2c-3.3 0-8 1.7-8 5v1h16v-1c0-3.3-4.7-5-8-5z',
	apply: 'M6 2h9l5 5v15H6V2zm8 1.5V8h4.5L14 3.5zM8 12h8v1.5H8V12zm0 3h8v1.5H8V15z',
	footer: 'M4 4h16v10H4V4zm0 12h16v4H4v-4z',
	final: 'M3 11v2h3l5 4V7L6 11H3zm12-2.5v7a3.5 3.5 0 000-7z',
};
export const jspIcon = ( name ) => ( { src: mk( ICONS[ name ] || ICONS.hero ), foreground: '#e3261c' } );

/** Background film: replace the video file and/or its poster frame from the Media Library. video/poster = { id, url }. */
export function JspVideo( { video, poster, onVideo, onPoster, ...rest } ) {
	const v = video || {};
	const p = poster || {};
	return (
		<span className="jsp-videoedit">
			<video { ...rest } src={ themeUrl( v.url ) } poster={ themeUrl( p.url ) } controls muted playsInline preload="metadata" />
			<MediaUploadCheck>
				<span className="jsp-video-ctl">
					<MediaUpload
						allowedTypes={ [ 'video' ] }
						value={ v.id }
						onSelect={ ( m ) => onVideo( { id: m.id, url: m.url } ) }
						render={ ( { open } ) => (
							<Button variant="primary" icon={ upload } onClick={ open }>{ __( 'Replace video', 'jsp-theme' ) }</Button>
						) }
					/>
					<MediaUpload
						allowedTypes={ [ 'image' ] }
						value={ p.id }
						onSelect={ ( m ) => onPoster( { id: m.id, url: m.url } ) }
						render={ ( { open } ) => (
							<Button variant="secondary" icon={ upload } onClick={ open }>{ __( 'Replace poster image', 'jsp-theme' ) }</Button>
						) }
					/>
				</span>
			</MediaUploadCheck>
		</span>
	);
}
