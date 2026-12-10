'use strict';
// Pruebas aisladas del temporizador. No se conecta a una base real.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const root=path.join(__dirname,'..');
let ts;try{ts=createRequire(path.join(root,'backend','package.json'))('typescript')}catch{ts=require('typescript')}
const file=path.join(root,'backend/src/common/limpieza-archivados.ts');
const source=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText;
const mod={exports:{}};let scheduled,period,cleared=0,warnings=0,queries=0;
new Function('require','module','exports','setInterval','clearInterval',source)(n=>n==='@nestjs/common'?{Logger:class{warn(){warnings++}log(){}}}:require(n),mod,mod.exports,(fn,ms)=>{scheduled=fn;period=ms;return {unref(){}}},()=>{cleared++});
const {LimpiezaArchivados}=mod.exports;
const flush=()=>new Promise(r=>setImmediate(r));
(async()=>{
 process.env.ARCHIVE_AUTO_PURGE='false';let w=new LimpiezaArchivados({query:async()=>{queries++;return [{total:0}]}});w.iniciar();assert.equal(queries,0);assert.equal(scheduled,undefined);console.log('OK desactivado por defecto/false');
 process.env.ARCHIVE_AUTO_PURGE='true';process.env.MAIL_ENABLED='false';let finish;w=new LimpiezaArchivados({query:q=>{assert.equal(q,'SELECT public.wb_purgar_archivados() AS total');queries++;return new Promise(r=>finish=r)}});w.iniciar();assert.equal(queries,1);assert.equal(period,3600000);console.log('OK arranque e intervalo independiente de SMTP');
 scheduled();assert.equal(queries,1);console.log('OK evita ejecuciones simultaneas');
 finish([{total:0}]);await flush();scheduled();assert.equal(queries,2);finish([{total:1}]);await flush();console.log('OK ciclos posteriores');
 w.detener();scheduled();assert.equal(queries,2);assert.equal(cleared,1);console.log('OK detencion');
 w=new LimpiezaArchivados({query:async()=>{throw Error('simulado')}});w.iniciar();await flush();assert.equal(warnings,1);w.detener();console.log('OK error no interrumpe el backend');
 console.log('COMPROBACIONES AISLADAS RETENCION: 6 OK');
})().catch(e=>{console.error(e);process.exitCode=1});
