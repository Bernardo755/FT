// Lee EXIF DateTimeOriginal desde un segmento JPEG sin cargar el archivo completo.
export async function readCaptureDate(file){
  try{
    if(!/^image\/(jpeg|jpg)$/i.test(file.type)) return new Date(file.lastModified||Date.now());
    const head=await file.slice(0,256*1024).arrayBuffer(); const v=new DataView(head);
    if(v.getUint16(0)!==0xFFD8) return new Date(file.lastModified||Date.now());
    let p=2;
    while(p+4<v.byteLength){if(v.getUint8(p)!==0xFF)break;const marker=v.getUint8(p+1);const len=v.getUint16(p+2);if(len<2)break;
      if(marker===0xE1 && p+4+len<=v.byteLength){const start=p+4;if(v.getUint32(start)!==0x45786966)return new Date(file.lastModified||Date.now());const t=start+6;const little=v.getUint16(t)===0x4949;const u16=(o)=>v.getUint16(o,little),u32=(o)=>v.getUint32(o,little);const ifd=t+u32(t+4);const n=u16(ifd);let exifIfd=null,date=null;
        for(let i=0;i<n;i++){const e=ifd+2+i*12,tag=u16(e);if(tag===0x8769)exifIfd=t+u32(e+8);if(tag===0x0132){const off=t+u32(e+8);date=readAscii(v,off,u32(e+4));}}
        if(exifIfd&&exifIfd+2<v.byteLength){const en=u16(exifIfd);for(let i=0;i<en;i++){const e=exifIfd+2+i*12;if(u16(e)===0x9003){date=readAscii(v,t+u32(e+8),u32(e+4));break;}}}
        const parsed=parseExif(date);if(parsed)return parsed;
      }
      p+=2+len;
    }
  }catch(e){console.warn('No se pudo leer EXIF',file.name,e);}
  return new Date(file.lastModified||Date.now());
}
function readAscii(v,o,n){let s='';for(let i=0;i<Math.min(n,40)&&o+i<v.byteLength;i++){const c=v.getUint8(o+i);if(!c)break;s+=String.fromCharCode(c);}return s;}
function parseExif(s){if(!s)return null;const m=s.match(/^(\d{4}):(\d{2}):(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+m[6]);return Number.isNaN(d.getTime())?null:d;}
export function dateParts(d){const y=d.getFullYear(),m=String(d.getMonth()+1).padStart(2,'0'),day=String(d.getDate()).padStart(2,'0');return {year:y,month:m,day,dateKey:`${y}-${m}-${day}`,monthLabel:new Intl.DateTimeFormat('es-MX',{month:'long'}).format(d)};}
export function formatBytes(n){if(!n)return '0 B';const u=['B','KB','MB','GB','TB'];const i=Math.min(Math.floor(Math.log(n)/Math.log(1024)),u.length-1);return `${(n/1024**i).toFixed(i?1:0)} ${u[i]}`;}
