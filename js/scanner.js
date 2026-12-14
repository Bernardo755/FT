import {readCaptureDate,dateParts} from './metadata.js';
const IMAGE_EXT=/\.(jpe?g|png|gif|webp|bmp|heic|heif|avif|tiff?)$/i;
const VIDEO_EXT=/\.(mp4|mov|m4v|3gp|webm|mkv)$/i;
export function isMediaFile(name,type=''){return type.startsWith('image/')||type.startsWith('video/')||IMAGE_EXT.test(name)||VIDEO_EXT.test(name);}
export async function scanDirectory(root,onProgress=()=>{}){
  const results=[];let visited=0;
  async function walk(dir,relative=''){
    for await(const entry of dir.values()){
      if(entry.name.startsWith('.'))continue;
      const path=relative?`${relative}/${entry.name}`:entry.name;
      if(entry.kind==='directory'){await walk(entry,path);continue;}
      if(entry.kind!=='file'||!isMediaFile(entry.name))continue;
      try{const file=await entry.getFile();const captured=await readCaptureDate(file);const parts=dateParts(captured);
        results.push({id:`${root.name}::${path}::${file.size}::${file.lastModified}`,name:file.name,relativePath:path,source:root.name,handle:entry,size:file.size,type:file.type||'',date:captured,dateKey:parts.dateKey,year:parts.year,month:parts.month,day:parts.day,monthLabel:parts.monthLabel,selected:true});
      }catch(err){console.warn('Archivo omitido',path,err);}
      visited++;if(visited%25===0){onProgress(visited,results.length);await new Promise(r=>setTimeout(r,0));}
    }
  }
  await walk(root);onProgress(visited,results.length,true);return results;
}
