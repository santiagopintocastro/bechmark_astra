// Optional development check. Set PLAYWRIGHT_PATH to an installed Playwright module.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const crypto=require('node:crypto');
function findPlaywright(){
  if(process.env.PLAYWRIGHT_PATH)return process.env.PLAYWRIGHT_PATH;
  try{return require.resolve('playwright');}catch{}
  const cache=path.join(require('node:os').homedir(),'.npm','_npx');
  if(fs.existsSync(cache))for(const dir of fs.readdirSync(cache)){
    const candidate=path.join(cache,dir,'node_modules','playwright');
    if(fs.existsSync(candidate))return candidate;
  }
  throw Error('Instala Playwright o indica su ubicación con PLAYWRIGHT_PATH.');
}
const {chromium}=require(findPlaywright());
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png'};
(async()=>{
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'laptop.png'))).digest('hex'),
    'd3ab5b877e8dcdf7baaa383e4cc2d37fdc26e2a6a383d258f42f5f6e3886c1e0');
  const server=http.createServer((req,res)=>{
    const file=path.basename(req.url.split('?')[0])||'index.html';
    if(!['index.html','laptop-viewer.js','geometry.js','render.js','laptop.png'].includes(file)){res.writeHead(404);res.end();return;}
    res.setHeader('content-type',mime[path.extname(file)]);fs.createReadStream(path.join(__dirname,file)).pipe(res);
  });
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  let browser;
  try {
    browser=await chromium.launch({channel:process.env.CHROME_CHANNEL||'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
    const page=await browser.newPage({viewport:{width:1320,height:840}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    const viewer=page.locator('laptop-viewer'),angle=()=>viewer.evaluate(v=>v.angle);
    const settle=a=>page.waitForFunction(a=>document.querySelector('laptop-viewer').angle===a,a,{timeout:8000});
    const capture=async name=>{
      // Read the actual framebuffer in the draw task, before WebGL discards it.
      const colors=await viewer.evaluate(v=>{
        v.seek(v.angle);
        const canvas=v.shadowRoot.querySelector('canvas'),gl=canvas.getContext('webgl');
        const pixels=new Uint8Array(canvas.width*canvas.height*4);
        gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        let cyan=false,violet=false;
        for(let i=0;i<pixels.length;i+=4){
          const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]];
          if(g>r+55&&b>r+65&&g>150)cyan=true;
          if(b>r+65&&b>g+55&&b>170)violet=true;
          if(cyan&&violet)break;
        }
        return {cyan,violet};
      });
      assert.deepEqual(colors,{cyan:true,violet:true},'Colores del logotipo en '+name);
      const dir=process.env.CAPTURE_DIR || process.argv[2];
      if(dir)await page.screenshot({path:path.join(dir,name+'.png')});
    };
    await page.waitForFunction(()=>{
      const root=document.querySelector('laptop-viewer')?.shadowRoot;
      return root&&(root.querySelector('canvas').width>300||root.querySelector('.error').textContent);
    });
    assert.equal(await page.locator('.error').textContent(),'');
    assert.equal(await angle(),0);await capture('closed');
    await page.locator('canvas').click();
    await page.waitForFunction(()=>document.querySelector('laptop-viewer').angle>12);
    const reversal=await viewer.evaluate(v=>{const before=v.angle;v.shadowRoot.querySelector('canvas').click();return [before,v.angle,v.target];});
    assert.equal(reversal[0],reversal[1]);assert.equal(reversal[2],0);await settle(0);
    await page.locator('.ref').click();
    await settle(.36381*180/Math.PI);await capture('reference');
    await page.locator('.primary').click();await settle(110);await capture('open');
    await page.locator('canvas').focus();await page.keyboard.press('Enter');await settle(0);
    await page.setViewportSize({width:390,height:720});await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.primary').click();assert.equal(await angle(),110);await capture('mobile');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);
    console.log('OK · PNG original, WebGL, cierre, inversión, referencia, 110°, teclado y vista móvil.');
  }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
