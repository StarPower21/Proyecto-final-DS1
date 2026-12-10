'use strict';
// Unit checks with mocked Nest/Angular/SMTP and database; not an integration test.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{createRequire}=require('node:module');
const root=path.join(__dirname,'..');
let ts;try{ts=createRequire(path.join(root,'backend','package.json'))('typescript')}catch{ts=require('typescript')}
const opt={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true};
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(['node_modules','.git','.angular','dist'].includes(d.name)?[]:walk(path.join(p,d.name))):[path.join(p,d.name)]);}
const files=walk(root).filter(p=>p.endsWith('.ts')&&!p.includes('node_modules')&&!p.includes('/dist/'));
// Only check files of this patch when the script is run after install; old source is also valid to check.
for(const p of files){const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:opt,reportDiagnostics:true});assert.equal((r.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,p)}
console.log('Sintaxis TypeScript:',files.length,'archivos');
class HttpException extends Error{constructor(m,s){super(m);this.status=s}}
const HttpStatus={BAD_REQUEST:400,FORBIDDEN:403,CONFLICT:409,TOO_MANY_REQUESTS:429,SERVICE_UNAVAILABLE:503};
const mocks={'@nestjs/common':{HttpException,HttpStatus,Logger:class{warn(){}}},'@angular/core':{Component:()=>x=>x,input:{required:()=>()=>''}},'bcryptjs':{hash:async()=>'<hash simulado>'},'typeorm':{}};
function load(rel,extra={}){const p=path.join(root,rel);const js=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:opt}).outputText;const mod={exports:{}};new Function('require','module','exports',js)(n=>{if(n in extra)return extra[n];if(n in mocks)return mocks[n];return require(n)},mod,mod.exports);return mod.exports;}
const backend=load('backend/src/common/contrasena-a8.ts'),front=load('frontend/src/app/shared/password-rules.ts');
let count=0;function ok(name,fn){fn();count++;console.log('OK',name)}
async function check(name,fn){await fn();count++;console.log('OK',name)}
async function main(){
for(const [name,v,expected] of [['completa','Frase#123',true],['corta','Aa1!',false],['sin mayúscula','frase#123',false],['sin minúscula','FRASE#123',false],['sin número','Frase#abcd',false],['sin símbolo','Frase1234',false],['excede bcrypt','Aa1!'+ 'é'.repeat(35),false],['símbolo unicode','Frase€123',true]])ok(name,()=>{let b=true;try{backend.validarContrasena(v)}catch{b=false}assert.equal(b,expected);assert.equal(front.contrasenaValida(v),expected)});
ok('nombres separados',()=>assert.equal(backend.validarNombres(' Ana ',' López '),'Ana López'));
ok('apellido vacío rechazado',()=>assert.throws(()=>backend.validarNombres('Ana',' ')));
const correo=load('backend/src/common/correo-cuenta-a8.ts',{'./correo-acceso':{correoPermitido:()=>true}});
process.env.MAIL_APP_URL='https://workboard.example';ok('enlace no envía token como query',()=>assert.equal(correo.enlaceCuenta('recuperar','abc'),'https://workboard.example/recuperar#abc'));
process.env.MAIL_APP_URL='http://bad.example';ok('rechaza HTTP remoto',()=>assert.throws(()=>correo.enlaceCuenta('recuperar','abc')));
const accounts=load('backend/src/auth/cuentas-a8.ts',{'../common/contrasena-a8':backend,'../common/correo-acceso':{correoPermitido:()=>true},'../common/correo-cuenta-a8':{servicioCorreoActivo:()=>true,enlaceCuenta:()=> 'https://example.test/invitacion#token',enviarCorreoCuenta:async()=>{}},'./auth.types':{obtenerJwtSecret:()=> 'test-secret'}});
function db(responses){const calls=[];return {calls,transaction:async fn=>fn({query:async(s,p)=>{calls.push([s,p]);if(!responses.length)throw Error('Consulta inesperada');return responses.shift()}})};}
await check('no acepta token inexistente',async()=>{const d=db([[]]);await assert.rejects(()=>new accounts.CuentasA8(d).aceptar('a'.repeat(64),1),e=>e.status===403);assert.equal(d.calls.length,1)});
await check('no acepta con correo distinto',async()=>{const d=db([[{tablero_id:1}],[{id:1}],[{email:'a@test.test'}],[{id:2,email:'b@test.test'}]]);await assert.rejects(()=>new accounts.CuentasA8(d).aceptar('a'.repeat(64),2),e=>e.status===403);assert.equal(d.calls.length,4)});
await check('no invita observador/no administrador',async()=>{const d=db([[{id:1,nombre:'test'}],[]]);await assert.rejects(()=>new accounts.CuentasA8(d).invitar(1,2,'a@test.test','miembro'),e=>e.status===403);assert.equal(d.calls.length,2)});
await check('reset expirado/inexistente no modifica nada',async()=>{const d=db([[]]);await assert.rejects(()=>new accounts.CuentasA8(d).restablecer('a'.repeat(64),'Frase#123'),e=>e.status===400);assert.equal(d.calls.length,1)});
await check('reset válido revoca sesiones y código previo',async()=>{const d=db([[{usuario_id:1}],[{id:1}],[{usuario_id:1}],[],[],[],[]]);assert.deepEqual(await new accounts.CuentasA8(d).restablecer('a'.repeat(64),'Frase#123'),{ok:true});assert.ok(d.calls.some(([s])=>s.includes('wb_sesiones SET revocada=true')));assert.ok(d.calls.some(([s])=>s.includes('wb_codigos_acceso SET usado=true')))});
console.log('COMPROBACIONES AISLADAS A8:',count,'OK');}
main().catch(e=>{console.error(e);process.exitCode=1});
