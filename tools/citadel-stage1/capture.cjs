const fs=require('node:fs'),path=require('node:path');
(async()=>{
  const server=await require('./server.cjs')();
  let browser;try{browser=await require('playwright').chromium.launch({
    executablePath:process.env.CHROMIUM, args:['--disable-gpu','--no-sandbox']});
    const errors=[];
    const page=await browser.newPage();
    page.on("pageerror",err=>errors.push(err));
    const dir=process.argv[2];
    fs.mkdirSync(dir,{recursive:true});
    await page.goto('http://127.0.0.1:'+server.address().port);
    for(const name of process.argv.slice(3)){
      const wide=name==='overview';
      await page.setViewportSize(wide?{width:4900,height:2150}:{width:1400,height:850});
      await page.evaluate(n=>window.citadelStudy.go(n),name);
      await page.screenshot({path:path.join(dir,name+'.png')});
    }
    if(errors.length)throw errors[0];
  }finally{server.close();await browser?.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
