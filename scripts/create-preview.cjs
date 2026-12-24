"use strict";
const fs=require("node:fs"),path=require("node:path");
const assets=path.resolve(__dirname,"../app/src/main/assets");
const input=fs.readFileSync(path.join(assets,"index.html"),"utf8");
const out=process.argv[2]||path.resolve(__dirname,"../LuyenThiSung_Preview.html");
function escapeClosingScript(script){return script.replace(/<\/script/gi,"<\\/script")}
let html=input.replace(/<script src="(question-bank|content)\.js"><\/script>/g,(_,name)=>{
  let script=fs.readFileSync(path.join(assets,name+".js"),"utf8");
  if(name==="content")script=script.replace(/src: "(figures\/[A-Za-z0-9._-]+\.png)"/g,(_,src)=>'src: "data:image/png;base64,'+fs.readFileSync(path.join(assets,src)).toString("base64")+'"');
  return "<script>\n"+escapeClosingScript(script)+"\n</script>";
});
fs.writeFileSync(out,html);
console.log("Preview:",out);
