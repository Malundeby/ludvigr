#!/bin/sh
# Bygger skriptet i trepaarad/index.html fra verktoy/trepaarad-kilde.js.
# Koden gjøres om til ES5 med Babel, så 3 på rad virker på eldre iPader (iOS 9 og nyere).
# Kjør fra roten av ludvigr:  sh verktoy/bygg-trepaarad.sh
set -e
B=/tmp/ludvigr-babel7
if [ ! -d "$B/node_modules/@babel/core" ]; then
  mkdir -p "$B" && (cd "$B" && npm init -y >/dev/null && npm i -s @babel/core@7 @babel/preset-env@7 babel-plugin-transform-async-to-promises@0.8)
fi
NODE_PATH="$B/node_modules" node -e '
const babel=require("'"$B"'/node_modules/@babel/core"),fs=require("fs");
const src=fs.readFileSync("verktoy/trepaarad-kilde.js","utf8");
const o={babelrc:false,configFile:false,compact:false,comments:false};
const steg1=babel.transformSync(src,Object.assign({plugins:["'"$B"'/node_modules/babel-plugin-transform-async-to-promises"]},o)).code;
const out=babel.transformSync(steg1,Object.assign({presets:[["'"$B"'/node_modules/@babel/preset-env",{targets:{ios:"9"}}]]},o)).code;
const f="trepaarad/index.html";let h=fs.readFileSync(f,"utf8");
const a=h.indexOf("<script id=\"spill\">"),b=h.indexOf("</script>",a);
if(a<0||b<0)throw new Error("fant ikke <script id=spill>");
h=h.slice(0,a)+"<script id=\"spill\">\n"+out.replace(/<\/script/gi,"<\\/script")+"\n"+h.slice(b);
fs.writeFileSync(f,h);console.log("bygget",out.length,"tegn");'
