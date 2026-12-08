import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {inflateRawSync} from 'node:zlib';
function extract(archive,names){
const zip=readFileSync(new URL('../../'+archive,import.meta.url));
const wanted=new Set(names);
const out=new URL('../public/images/',import.meta.url);mkdirSync(out,{recursive:true});
let end=zip.length-22;while(end>=Math.max(0,zip.length-65557)&&zip.readUInt32LE(end)!==0x06054b50)end--;if(end<0||zip.readUInt32LE(end)!==0x06054b50)throw Error('Invalid ZIP');
let pos=zip.readUInt32LE(end+16);const count=zip.readUInt16LE(end+10);
for(let i=0;i<count;i++){if(zip.readUInt32LE(pos)!==0x02014b50)throw Error('Invalid directory');const method=zip.readUInt16LE(pos+10),size=zip.readUInt32LE(pos+20),length=zip.readUInt32LE(pos+24),n=zip.readUInt16LE(pos+28),extra=zip.readUInt16LE(pos+30),comment=zip.readUInt16LE(pos+32),offset=zip.readUInt32LE(pos+42),name=zip.toString('utf8',pos+46,pos+46+n);pos+=46+n+extra+comment;if(!wanted.has(name))continue;if(length>2000000||zip.readUInt32LE(offset)!==0x04034b50)throw Error('Invalid image entry');const start=offset+30+zip.readUInt16LE(offset+26)+zip.readUInt16LE(offset+28);const bytes=zip.subarray(start,start+size);const image=method===0?bytes:method===8?inflateRawSync(bytes,{maxOutputLength:2000000}):null;if(!image||image.length!==length||!((image.toString('ascii',0,4)==='RIFF'&&image.toString('ascii',8,12)==='WEBP')||(name.endsWith('.jpg')&&((image[0]===255&&image[1]===216)||image.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))))))throw Error('Invalid image '+name);writeFileSync(new URL(name,out),image);wanted.delete(name);console.log('Extracted '+name);}
if(wanted.size)throw Error('Missing images: '+[...wanted].join(', '));

}
extract('bloom-final-images.zip',['bloom-hero.webp','bloom-portrait.webp','bloom-skin.webp','bloom-studio.webp']);
extract('bloom-service-images.zip',['swirl-cornrows.webp','golden-fulani.webp','skincare-editorial.webp','black-fulani.webp']);

extract('bloom-product-images.zip',['coconut-scrub.webp','lavender-conditioner.webp','curly-collection.webp','mango-scrub.webp','body-care-collection.webp','fruit-scrubs.webp']);

extract('bloom-nail-images.zip',["blue-floral-nails.webp","gold-french-nails.webp","peach-floral-nails.webp","matching-mani-pedi.webp"]);

extract('bloom-facial-haircare-photos.zip',Array.from({length:7},(_,i)=>`${1000007765+i}.jpg`));
