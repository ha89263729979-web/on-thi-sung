const fs=require("node:fs"),path=require("node:path");
const assets=path.resolve(__dirname,"../app/src/main/assets");
const output=process.argv[2]||path.resolve(__dirname,"../LuyenThiSung_Preview.html");
const bank=fs.readFileSync(path.join(assets,"question-bank.js"),"utf8").replace(/"src": "(figures\/[A-Za-z0-9._-]+\.png)"/g,(_,p)=>'"src": "data:image/png;base64,'+fs.readFileSync(path.join(assets,p)).toString("base64")+'"').replace(/<\/script/gi,"<\\/script");
const html=fs.readFileSync(path.join(assets,"index.html"),"utf8").replace('<script src="question-bank.js"></script>',()=>'<script>\n'+bank+'\n</script>');
fs.writeFileSync(output,html);
console.log("Preview:",output);
