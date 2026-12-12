import {left,width,height} from './layers.js';

function mesh(pixels) {
  const step=10,cols=Math.ceil(width/step)+1,rows=Math.ceil(height/step)+1;
  const vertices=[],uv=[],indices=[],ids=new Map();
  function point(r,c){
    const id=r*cols+c;
    if(!ids.has(id)){
      const x=Math.min(width,c*step),y=Math.min(height,r*step);
      ids.set(id,vertices.length/2);vertices.push(x+left,y);uv.push(x/width,y/height);
    }
    return ids.get(id);
  }
  for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
    let visible=false;
    for(let y=r*step;y<Math.min(height,(r+1)*step)&&!visible;y++){
      for(let x=c*step;x<Math.min(width,(c+1)*step);x++)if(pixels.data[4*(y*width+x)+3]){visible=true;break;}
    }
    if(!visible)continue;
    const a=point(r,c),b=point(r,c+1),d=point(r+1,c),e=point(r+1,c+1);
    indices.push(a,b,d,b,e,d);
  }
  return {vertices:new Float32Array(vertices),uv:new Float32Array(uv),indices:new Uint16Array(indices),xy:new Float32Array(vertices.length)};
}

export function renderer(canvas,parts) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl)throw Error('Activa WebGL en tu navegador para reproducir el salto.');
  const program=gl.createProgram();
  function shader(type,source){
    const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
  }
  shader(gl.VERTEX_SHADER,`attribute vec2 pos,uv;uniform vec4 view;varying vec2 tex;
    void main(){tex=uv;gl_Position=vec4(pos*view.xy+view.zw,0.,1.);}`);
  shader(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D photo;varying vec2 tex;
    void main(){gl_FragColor=texture2D(photo,tex);}`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const position=gl.getAttribLocation(program,'pos'),uv=gl.getAttribLocation(program,'uv'),view=gl.getUniformLocation(program,'view');
  gl.enableVertexAttribArray(position);gl.enableVertexAttribArray(uv);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  function buffer(target,data,usage){
    const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,usage);return b;
  }
  const layers=Object.entries(parts).map(([name,img])=>{
    const m=mesh(img),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,dir,gl.CLAMP_TO_EDGE);
    for(const filter of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,filter,gl.LINEAR);
    return {...m,name,texture,coords:buffer(gl.ARRAY_BUFFER,m.xy,gl.DYNAMIC_DRAW),texCoords:buffer(gl.ARRAY_BUFFER,m.uv,gl.STATIC_DRAW),
      faces:buffer(gl.ELEMENT_ARRAY_BUFFER,m.indices,gl.STATIC_DRAW)};
  });
  const shadow=document.querySelector('.shadow');
  return pose=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,ratio=Math.min(devicePixelRatio||1,2.5);
    const cw=Math.round(w*ratio),ch=Math.round(h*ratio);
    if(canvas.width!==cw || canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
    gl.viewport(0,0,cw,ch);gl.clear(gl.COLOR_BUFFER_BIT);
    const s=Math.min(h*.92/1250,w*.89/725);
    const bottom=h*.92;
    gl.uniform4f(view,2*s/w,-2*s/h,-2*762*s/w,1-2*(bottom-1016*s)/h);
    for(const m of layers){
      const warp=pose[m.name];
      for(let j=0;j<m.xy.length;j+=2){
        const p=warp(m.vertices[j],m.vertices[j+1]);m.xy[j]=p[0];m.xy[j+1]=p[1];
      }
      gl.bindBuffer(gl.ARRAY_BUFFER,m.coords);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.xy);
      gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,m.texCoords);gl.vertexAttribPointer(uv,2,gl.FLOAT,false,0,0);
      gl.bindTexture(gl.TEXTURE_2D,m.texture);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.faces);
      gl.drawElements(gl.TRIANGLES,m.indices.length,gl.UNSIGNED_SHORT,0);
    }
    const altitude=-pose.air/207;
    shadow.style.width=s*(448+88*altitude)+'px';shadow.style.height=s*(35+16*altitude)+'px';
    shadow.style.top=bottom-4*s+'px';shadow.style.opacity=1-.60*altitude;
  };
}
