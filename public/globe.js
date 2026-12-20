(function(){
  var cv=document.getElementById('globeCanvas');
  if(!cv) return;
  var gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
  if(!gl) return;

  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s;}

  var VS=[
    'attribute vec3 aP; attribute vec2 aUV;',
    'varying vec2 vUV; varying vec3 vN;',
    'uniform float rotY;',
    'void main(){',
    '  float c=cos(rotY), s=sin(rotY);',
    '  vec3 p2=vec3(aP.x*c + aP.z*s, aP.y, -aP.x*s + aP.z*c);',
    '  vN=p2; vUV=aUV;',
    '  gl_Position=vec4(p2.x*1.02, p2.y*1.02, p2.z, 1.0);',
    '}'
  ].join('\n');

  var FS=[
    'precision mediump float;',
    'varying vec2 vUV; varying vec3 vN;',
    'uniform sampler2D tex;',
    'void main(){',
    '  vec3 n=normalize(vN);',
    '  vec3 L=normalize(vec3(-0.45,0.55,0.72));',
    '  float d=max(dot(n,L),0.0);',
    '  vec3 col=texture2D(tex, vUV).rgb;',
    '  vec3 lit=col*(0.28+0.9*d);',
    '  float rim=pow(1.0-max(n.z,0.0),2.6);',
    '  vec3 atm=vec3(0.42,0.92,0.90)*rim*0.55;',
    '  float spec=pow(max(dot(n,normalize(L+vec3(0.0,0.0,1.0))),0.0),26.0)*0.35;',
    '  vec3 outc=lit+atm+vec3(spec);',
    '  gl_FragColor=vec4(outc,1.0);',
    '}'
  ].join('\n');

  var prog=gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog, gl.LINK_STATUS)){ console.warn(gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);

  var SEGL=44, SEGW=88;
  var verts=[], uvs=[], idx=[];
  for(var i=0;i<=SEGL;i++){
    var v=i/SEGL, phi=v*Math.PI;
    for(var j=0;j<=SEGW;j++){
      var u=j/SEGW, th=u*Math.PI*2;
      var x=Math.sin(phi)*Math.cos(th), y=Math.cos(phi), z=Math.sin(phi)*Math.sin(th);
      verts.push(x,y,z); uvs.push(u, 1.0-v);
    }
  }
  for(var i2=0;i2<SEGL;i2++){
    for(var j2=0;j2<SEGW;j2++){
      var a=i2*(SEGW+1)+j2, b=a+SEGW+1;
      idx.push(a,b,a+1, a+1,b,b+1);
    }
  }
  var vbuf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,vbuf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
  var ubuf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,ubuf);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uvs),gl.STATIC_DRAW);
  var ibuf=gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);

  var aP=gl.getAttribLocation(prog,'aP'), aUV=gl.getAttribLocation(prog,'aUV');
  var uRot=gl.getUniformLocation(prog,'rotY');
  var uTex=gl.getUniformLocation(prog,'tex');

  gl.enableVertexAttribArray(aP); gl.enableVertexAttribArray(aUV);
  gl.bindBuffer(gl.ARRAY_BUFFER,vbuf); gl.vertexAttribPointer(aP,3,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,ubuf); gl.vertexAttribPointer(aUV,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ibuf);

  var tex=gl.createTexture();
  var texReady=false;
  var img=new Image();
  img.onload=function(){
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    texReady=true;
  };
  img.src='./globe_tex2.png';

  gl.clearColor(0,0,0,0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);

  var ang=0, t0=performance.now(), last=t0;
  function frame(){
    var t=performance.now(); var dt=Math.min(0.05,(t-last)/1000); last=t;
    if(cv.style.display!=='none' && texReady){
      var spd=(window.__pSpd===undefined?10:window.__pSpd);
      ang=(ang + spd*0.8*Math.PI/180*dt) % (Math.PI*2);
      var w=Math.max(1,cv.clientWidth);
      if(cv.width!==w*2){ cv.width=w*2; cv.height=w*2; }
      gl.viewport(0,0,cv.width,cv.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uRot, ang);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex); gl.uniform1i(uTex,0);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
