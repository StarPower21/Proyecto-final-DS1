'use strict';
// Isolated tests: mocks of Nest, DB and SMTP. Real integration must be tested separately.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{createRequire}=require('node:module');
const root=path.join(__dirname,'..');
let ts;try{ts=createRequire(path.join(root,'backend','package.json'))('typescript')}catch{ts=require('typescript')}
const opt={target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true};
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(['node_modules','.git','.angular','dist','coverage'].includes(d.name)?[]:walk(path.join(p,d.name))):[path.join(p,d.name)]);}
const files=walk(root).filter(p=>p.endsWith('.ts'));
for(const p of files){const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:opt,reportDiagnostics:true});assert.equal((r.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0,p)}
console.log('Sintaxis TypeScript:',files.length,'archivos');
class HttpException extends Error{constructor(m,s){super(m);this.status=s}}
const HttpStatus={BAD_REQUEST:400,UNAUTHORIZED:401,FORBIDDEN:403,NOT_FOUND:404,CONFLICT:409,TOO_MANY_REQUESTS:429,SERVICE_UNAVAILABLE:503};
const nest={HttpException,HttpStatus,Injectable:()=>x=>x,Logger:class{warn(){}}};
const shared={'@nestjs/common':nest,'@nestjs/typeorm':{InjectRepository:()=>()=>{}},'bcryptjs':{hashSync:()=> 'dummy',compare:async(a,b)=>a===b,hash:async()=>'<hash simulado>'},'jsonwebtoken':{sign:p=>'jwt-'+p.sid},'typeorm':{In:x=>x}};
function load(rel,extra={}){const p=path.join(root,rel);const js=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:opt}).outputText;const m={exports:{}};new Function('require','module','exports',js)(n=>{if(n in extra)return extra[n];if(n in shared)return shared[n];if(n.startsWith('.'))return {};return require(n)},m,m.exports);return m.exports;}
let count=0;async function check(name,fn){await fn();count++;console.log('OK',name)}
const user={id:1,email:'user@test.invalid',nombre:'Prueba',contrasena:'correcta'};const secret='test-secret';
let sent=[];let requireCode=true;
const {AuthService}=load('backend/src/auth/auth.service.ts',{'./cuentas-a8':{CuentasA8:class{}},'./auth.types':{obtenerJwtSecret:()=>secret},'../common/correo-acceso':{exigeCodigo:()=>requireCode,correoPermitido:()=>true,enviarCodigo:async(email,code)=>sent.push({email,code})}});
process.env.MAIL_ENABLED='true';
function loginMock(recent,disabled=false,hash=user.contrasena){const calls=[];const db={transaction:async fn=>fn({query:async(q,p)=>{calls.push([q,p]);if(q.startsWith('SELECT contrasena'))return [{contrasena:hash,acceso_deshabilitado:disabled,correo_reciente:recent}];if(q.includes('WITH solicitud'))return [{reto:p[1]}];return [];}})};return {calls,auth:new AuthService({buscarPorEmailConContrasena:async()=>user},db)};}
const login=(auth,password='correcta')=>auth.login({email:user.email,contrasena:password});
const reset=()=>{sent=[];requireCode=true};
const {TablerosService}=load('backend/src/tableros/tableros.service.ts',{'../common/permisos.service':{SOLO_ADMIN:['admin'],EDITORES:['admin','miembro']}});
function archiveMock({role='admin',archived=false,purged=false,listArchived=false,limit=null,total=0,listExists=true}={}){
 const calls=[],hist=[];const db={transaction:async fn=>fn({findOneOrFail:async()=>({id:1}),query:async(q,p)=>{calls.push([q,p]);if(q.startsWith('SELECT lista_id'))return [{lista_id:2}];if(q.startsWith('SELECT * FROM public.listas'))return listExists?[{id:2,archivada:listArchived,limite:limit}]:[];if(q.startsWith('SELECT * FROM public.tarjetas'))return purged?[]:[{id:3,archivada:archived,titulo:'Tarjeta prueba'}];if(q.startsWith('SELECT count'))return [{total,siguiente:total}];if(q.startsWith('SELECT id,nombre FROM public.listas'))return listArchived?[{id:2,nombre:'Lista prueba'}]:[];return [];}})};
 const perms={exigirRol:async(_u,_b,roles)=>{if(!roles.includes(role))throw new HttpException('Sin permisos',403);}};
 const service=new TablerosService(null,null,null,null,null,null,db,perms,{registrar:async(...args)=>hist.push(args)});return {service,calls,hist};
}
async function main(){
 await check('primer acceso solicita código y no emite JWT',async()=>{reset();const x=loginMock(false);const r=await login(x.auth);assert.equal(r.requiereCodigo,true);assert.ok(!r.token);assert.equal(sent.length,1);assert.equal(x.calls.some(([q])=>q.includes('INSERT INTO public.wb_sesiones')),false)});
 await check('acceso reciente emite sesión confirmada sin correo',async()=>{reset();const x=loginMock(true);const r=await login(x.auth);assert.ok(r.token);assert.equal(sent.length,0);assert.ok(x.calls.some(([q])=>q.includes('SET ultimo_acceso_en=now()')));assert.ok(x.calls.some(([q,p])=>q.includes('INSERT INTO public.wb_sesiones')&&p[2]===true));});
 await check('comprobación SQL usa fecha verificada y ventana de 30 días',async()=>{reset();const x=loginMock(false);await login(x.auth);assert.match(x.calls[0][0],/correo_verificado_en IS NOT NULL AND ultimo_acceso_en IS NOT NULL AND ultimo_acceso_en>now\(\)-interval '30 days'/)});
 await check('contraseña incorrecta no emite sesión',async()=>{reset();const x=loginMock(true);await assert.rejects(()=>login(x.auth,'mal'),e=>e.status===401);assert.equal(x.calls.length,0);assert.equal(sent.length,0)});
 await check('cuenta deshabilitada no emite sesión',async()=>{reset();const x=loginMock(true,true);await assert.rejects(()=>login(x.auth),e=>e.status===401);assert.equal(sent.length,0)});
 await check('cambio concurrente de hash impide el login',async()=>{reset();const x=loginMock(true,false,'otro-hash');await assert.rejects(()=>login(x.auth),e=>e.status===401)});
 await check('código válido registra fecha y crea sesión confirmada',async()=>{reset();const reto=crypto.randomUUID(),code='123456';const h=crypto.createHmac('sha256',secret).update('wb-email-code:'+reto+':'+code).digest('hex');const calls=[];const answers=[[{usuario_id:1}],[{id:1}],[{usuario_id:1,huella:h,intentos:0,usado:false,vence_en:new Date(Date.now()+600000),nombre:user.nombre,email:user.email}],[],[],[],[]];const db={transaction:async fn=>fn({query:async(q,p)=>{calls.push([q,p]);return answers.shift()??[];}})};const auth=new AuthService({},db);const r=await auth.verificar(reto,code);assert.ok(r.token);assert.ok(calls.some(([q])=>q.includes('correo_verificado_en=now()')));assert.ok(calls.some(([q])=>q.includes('ultimo_acceso_en=now()')));});
 await check('restablecer y cambiar contraseña invalidan periodo reciente',async()=>{for(const p of ['backend/src/auth/cuentas-a8.ts','backend/src/tableros/tableros.service.ts'])assert.match(fs.readFileSync(path.join(root,p),'utf8'),/contrasena=\$2,ultimo_acceso_en=NULL/)});
 await check('observador no archiva tarjeta',async()=>{const x=archiveMock({role:'observador'});await assert.rejects(()=>x.service.cambiarArchivoTarjeta(1,3,4,'archivar'),e=>e.status===403);assert.equal(x.calls.length,0)});
 await check('miembro archiva tarjeta conservando historial',async()=>{const x=archiveMock({role:'miembro'});assert.deepEqual(await x.service.cambiarArchivoTarjeta(1,3,4,'archivar'),{ok:true});assert.ok(x.calls.some(([q,p])=>q.includes('SET archivada=true,purgada=$2')&&p[1]===false));assert.equal(x.hist.length,1)});
 await check('miembro no purga tarjeta',async()=>{const x=archiveMock({role:'miembro',archived:true});await assert.rejects(()=>x.service.cambiarArchivoTarjeta(1,3,4,'purgar'),e=>e.status===403)});
 await check('administrador no purga tarjeta activa',async()=>{const x=archiveMock();await assert.rejects(()=>x.service.cambiarArchivoTarjeta(1,3,4,'purgar'),e=>e.status===409)});
 await check('restaurar con WIP lleno no modifica la tarjeta',async()=>{const x=archiveMock({archived:true,limit:2,total:2});await assert.rejects(()=>x.service.cambiarArchivoTarjeta(1,3,4,'restaurar'),e=>e.status===409);assert.ok(!x.calls.some(([q])=>q.startsWith('UPDATE public.tarjetas')))});
 await check('restaurar tarjeta conserva posición final y datos',async()=>{const x=archiveMock({archived:true,limit:3,total:2});await x.service.cambiarArchivoTarjeta(1,3,4,'restaurar');assert.ok(x.calls.some(([q,p])=>q.includes('SET archivada=false,orden=$2')&&p[1]===2))});
 await check('restaurar tarjeta de lista archivada se rechaza',async()=>{const x=archiveMock({archived:true,listArchived:true});await assert.rejects(()=>x.service.cambiarArchivoTarjeta(1,3,4,'restaurar'),e=>e.status===409)});
 await check('purga lógica de lista archivada conserva filas e historial',async()=>{const x=archiveMock({listArchived:true});await x.service.purgarLista(1,2,4);assert.ok(x.calls.some(([q])=>q.includes('SET purgada=true')));assert.ok(x.calls.some(([q])=>q.includes('SET archivada=true,purgada=true')));assert.ok(!x.calls.some(([q])=>q.includes('DELETE FROM')));assert.equal(x.hist.length,1)});
 console.log('COMPROBACIONES AISLADAS A9:',count,'OK');
}
main().catch(e=>{console.error(e);process.exitCode=1});
