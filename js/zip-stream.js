// ZIP STORE (sin compresión) escrito progresivamente a FileSystemWritableFileStream.
// Mantiene en memoria únicamente metadatos del directorio central, no el contenido de los archivos.
const CRC_TABLE=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crcUpdate(crc,bytes){let c=crc;for(let i=0;i<bytes.length;i++)c=CRC_TABLE[(c^bytes[i])&255]^(c>>>8);return c>>>0;}
function u16(n){const a=new Uint8Array(2);new DataView(a.buffer).setUint16(0,n,true);return a;}
function u32(n){const a=new Uint8Array(4);new DataView(a.buffer).setUint32(0,n>>>0,true);return a;}
function join(...arrays){const len=arrays.reduce((s,a)=>s+a.length,0),out=new Uint8Array(len);let p=0;for(const a of arrays){out.set(a,p);p+=a.length;}return out;}
function dosDate(d){let y=Math.max(1980,d.getFullYear());return {time:(d.getHours()<<11)|(d.getMinutes()<<5)|(Math.floor(d.getSeconds()/2)),date:((y-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()};}
export class StreamingZipWriter{
  constructor(writable){this.writable=writable;this.offset=0;this.entries=[];this.closed=false;}
  async write(bytes){await this.writable.write(bytes);this.offset+=bytes.length;}
  async addFile(path,file,onProgress=()=>{}){
    if(this.closed)throw new Error('ZIP cerrado');
    const nameBytes=new TextEncoder().encode(path.replace(/\\/g,'/'));
    if(nameBytes.length>65535)throw new Error('Nombre de archivo demasiado largo.');
    if(file.size>0xFFFFFFFF||this.offset>0xFFFFFFFF)throw new Error('El formato ZIP clásico admite hasta 4 GB por archivo y por archivo ZIP. Divide el respaldo en varios ZIP.');
    const stamp=dosDate(new Date(file.lastModified||Date.now()));const start=this.offset;
    const local=join(u32(0x04034b50),u16(20),u16(0x0808),u16(0),u16(stamp.time),u16(stamp.date),u32(0),u32(0),u32(0),u16(nameBytes.length),u16(0),nameBytes);
    await this.write(local);
    let crc=0xFFFFFFFF,read=0;const reader=file.stream().getReader();
    try{while(true){const {done,value}=await reader.read();if(done)break;crc=crcUpdate(crc,value);read+=value.length;await this.write(value);onProgress(read,file.size);}}finally{reader.releaseLock();}
    crc=(crc^0xFFFFFFFF)>>>0;
    await this.write(join(u32(0x08074b50),u32(crc),u32(read),u32(read)));
    this.entries.push({nameBytes,crc,size:read,offset:start,time:stamp.time,date:stamp.date});
  }
  async close(){if(this.closed)return;const centralStart=this.offset;
    for(const e of this.entries){const h=join(u32(0x02014b50),u16(20),u16(20),u16(0x0808),u16(0),u16(e.time),u16(e.date),u32(e.crc),u32(e.size),u32(e.size),u16(e.nameBytes.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(e.offset),e.nameBytes);await this.write(h);}
    const centralSize=this.offset-centralStart;if(this.entries.length>65535||this.offset>0xFFFFFFFF||centralSize>0xFFFFFFFF)throw new Error('El ZIP superó los límites del formato clásico.');
    await this.write(join(u32(0x06054b50),u16(0),u16(0),u16(this.entries.length),u16(this.entries.length),u32(centralSize),u32(centralStart),u16(0)));
    this.closed=true;await this.writable.close();
  }
  async abort(){try{await this.writable.abort();}catch{}}
}
