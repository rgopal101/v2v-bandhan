import { z } from 'zod';
import sanitizeHtml from 'sanitize-html';
const text = max => z.string().max(max);
const url = z.string().max(2048).refine(value => !value || /^https?:\/\//i.test(value) && (() => { try { const parsed = new URL(value); return !parsed.username && !parsed.password; } catch { return false; } })(), 'Use an absolute HTTP or HTTPS URL');
const imagePath = z.string().max(2048).refine(value => !value || /^https?:\/\//i.test(value) && url.safeParse(value).success || /^[\w .-]+$/.test(value), 'Use an uploaded image URL or an existing image filename');
export const pageSchema = z.object({
 page_title: z.string().trim().min(1, 'Page title is required').max(255),
 page_slug: z.string().trim().max(255).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use a lowercase slug with hyphens only'),
 page_heading: text(255).optional(), short_description: text(2000).optional(),
 featured_image: imagePath.optional(), image_alt: text(255).optional(), page_content: text(2000000).optional(),
 status: z.union([z.literal(0),z.literal(1),z.literal('0'),z.literal('1')]).optional(),
 seo_title: text(255).optional(), seo_description: text(2000).optional(), seo_keywords: text(1000).optional(),
 canonical_url: url.optional(), meta_robots: z.enum(['index,follow','index,nofollow','noindex,follow','noindex,nofollow']).optional(),
 og_title: text(255).optional(), og_description: text(2000).optional(), og_image: url.optional(),
 twitter_card: z.enum(['summary','summary_large_image']).optional(), twitter_title: text(255).optional(), twitter_description: text(2000).optional(), twitter_image: url.optional(),
});
export function cleanPageHTML(value) {
 return sanitizeHtml(value, { allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', 'h1','h2','h3','h4','h5','h6','s','u','font'], allowedAttributes: { '*': ['style'], a: ['href','title','target','rel'], img: ['src','alt','title','width','height'], td: ['colspan','rowspan'], th: ['colspan','rowspan'], font: ['color','face','size'] }, allowedSchemes: ['http','https','mailto','tel'], allowProtocolRelative: false, allowedStyles: { '*': { 'text-align': [/^(left|right|center|justify)$/], 'font-weight': [/^(normal|bold|[1-9]00)$/], 'font-style': [/^(normal|italic)$/], 'text-decoration': [/^(underline|line-through|none)$/], 'color': [/^#[\da-f]{3,8}$/i, /^rgb\([\d,\s]+\)$/], 'font-size': [/^\d+(px|em|rem|%)$/, /^(small|medium|large)$/] } }, transformTags: { a: sanitizeHtml.simpleTransform('a', {rel:'noopener noreferrer'}) } });
}
export function validatePage(data, creating) {
 const result=(creating ? pageSchema : pageSchema.partial()).safeParse(data);
 if(!result.success) return { error: result.error.issues[0].message };
 const value=result.data;
 if(Object.hasOwn(value,'page_content')) value.page_content=cleanPageHTML(value.page_content);
 if(Object.hasOwn(value,'status')) value.status=Number(value.status);
 return {data:value};
}
