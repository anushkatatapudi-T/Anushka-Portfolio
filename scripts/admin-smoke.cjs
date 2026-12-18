/* Integration checks run against a disposable copy, never data/db.json in the workspace. */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const runtime = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-verification-'));
let password = crypto.randomBytes(24).toString('hex');
if (process.argv.includes('--browser-review')) {
  require('@next/env').loadEnvConfig(root,true,{info:()=>{},error:()=>{}});
  if (!process.env.ADMIN_PASSWORD) throw new Error('Browser review requires the configured local administrator password.');
  password=process.env.ADMIN_PASSWORD;
}
const secret = crypto.randomBytes(48).toString('hex');
const port = Number(process.argv.find(arg => arg.startsWith('--port='))?.split('=')[1] || 3147);
const proxyMode = process.argv.includes('--proxy');
const base = `http://127.0.0.1:${proxyMode ? port+1 : port}/portfolio`;
let server, proxyServer, cookie = '', passed = 0;
const originalHash = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'data/db.json'))).digest('hex');
const originalData = JSON.parse(fs.readFileSync(path.join(root, 'data/db.json'),'utf8'));
for (const folder of ['app','components','lib','data','public']) fs.cpSync(path.join(root,folder), path.join(runtime,folder), { recursive:true });
for (const file of ['next.config.js','tsconfig.json','tailwind.config.js','postcss.config.js','package.json','middleware.ts','next-env.d.ts']) fs.copyFileSync(path.join(root,file),path.join(runtime,file));
fs.symlinkSync(path.join(root,'node_modules'),path.join(runtime,'node_modules'),'junction');
if (proxyMode) fs.writeFileSync(path.join(runtime,'index.php'),fs.readFileSync(path.join(root,'index.php'),'utf8').replace("'http://127.0.0.1:3000'",`'http://127.0.0.1:${port}'`));
const env = { ...process.env, ADMIN_PASSWORD:password, JWT_SECRET:secret, NEXT_TELEMETRY_DISABLED:'1' };
delete env.VERCEL;
let logs = '';
function start() {
  server = spawn(process.execPath,[path.join(root,'node_modules/next/dist/bin/next'),'dev','-p',String(port)], { cwd:runtime, env, stdio:['ignore','pipe','pipe'], windowsHide:true });
  server.stdout.on('data',chunk => { logs += chunk; }); server.stderr.on('data',chunk => { logs += chunk; });
  if (proxyMode) {
    const php=process.platform==='win32'?path.resolve(root,'../../php/php.exe'):'php';
    proxyServer=spawn(php,['-S',`127.0.0.1:${port+1}`,'-t',runtime,path.join(runtime,'index.php')],{cwd:runtime,stdio:['ignore','pipe','pipe'],windowsHide:true});
    proxyServer.stdout.on('data',chunk=>{logs+=chunk;});proxyServer.stderr.on('data',chunk=>{logs+=chunk;});
  }
}
async function stop() {
  if (proxyServer && proxyServer.exitCode === null) { const closed = new Promise(resolve => proxyServer.once('exit',resolve)); proxyServer.kill(); await closed; }
  if (server && server.exitCode === null) { const closed = new Promise(resolve => server.once('exit',resolve)); server.kill(); await closed; }
}
async function ready() {
  for (let i=0;i<120;i++) { try { const res=await fetch(`${base}/api/portfolio/about/`); if (res.ok) return; } catch {} await new Promise(resolve=>setTimeout(resolve,500)); }
  throw new Error('Test server failed to start');
}
function check(value, name) { assert.ok(value,name); passed++; console.log(`PASS ${name}`); }
async function call(endpoint, method='GET', body, authorized=false, extra={}) {
  const headers={ Origin:new URL(base).origin, ...(body !== undefined ? { 'Content-Type':'application/json' } : {}), ...(authorized ? { Cookie:cookie } : {}), ...extra };
  const res=await fetch(`${base}${endpoint}/`,{ method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'manual' });
  let data; try { data=await res.json(); } catch { data=null; }
  return {res,data};
}
async function login() {
  const result=await call('/api/admin/login','POST',{password});
  check(result.res.ok,'valid administrator login');
  const header=result.res.headers.get('set-cookie');
  check(header.includes('HttpOnly') && header.includes('SameSite=strict'),'HTTP-only same-site session cookie');
  cookie=header.split(';')[0];
}
async function main() {
  if (process.argv.includes('--review-only')) {
    start(); await ready();
    console.log(`Disposable browser review ready: ${base}/`);
    await new Promise(()=>{});
  }
  if (process.argv.includes('--build')) {
    const build=spawn(process.execPath,[path.join(root,'node_modules/next/dist/bin/next'),'build'],{cwd:runtime,env,stdio:['ignore','pipe','pipe'],windowsHide:true});
    let buildOutput='';build.stdout.on('data',chunk=>{buildOutput+=chunk;});build.stderr.on('data',chunk=>{buildOutput+=chunk;});
    const code=await new Promise((resolve,reject)=>{build.once('exit',resolve);build.once('error',reject);});
    check(code===0,'production build in isolated checkout');
    if (code!==0) throw new Error(buildOutput.slice(-6000));
  }
  const ts = require('typescript');
  const Module = require('node:module');
  const compiled = new Map();
  function loadSource(relative) {
    if (compiled.has(relative)) return compiled.get(relative);
    const filename=path.join(root,relative);
    const loaded=new Module(filename,module); loaded.filename=filename; loaded.paths=module.paths;
    const originalRequire=loaded.require.bind(loaded);
    loaded.require=id=>id==='@/lib/education'?loadSource('lib/education.ts'):originalRequire(id);
    loaded._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText,filename);
    compiled.set(relative,loaded.exports); return loaded.exports;
  }
  const academic=loadSource('lib/education.ts');
  const sourceData=JSON.parse(fs.readFileSync(path.join(root,'data/db.json'),'utf8'));
  const btech=sourceData.education.find(item=>item.id==='edu-1');
  const parsedGrade=academic.parseAcademicGrade(btech.grade);
  check(parsedGrade.years[0].cgpa==='9.48' && parsedGrade.years[0].status==='Completed','first year result and completed status');
  check(parsedGrade.years[1].status==='Currently pursuing' && parsedGrade.years[1].cgpa==='','second year current, no invented CGPA');
  check(btech.endYear==='2029 (Expected)' && btech.institution.includes('(Autonomous), Hyderabad'),'updated institution and expected completion');
  check(academic.formatAcademicGrade(parsedGrade.summary,parsedGrade.years)===btech.grade,'year-wise grades round-trip');
  for (const grade of ['98.8%','9.2 CGPA','Legacy grade\nAdditional detail']) {
    const parsed=academic.parseAcademicGrade(grade);
    check(academic.formatAcademicGrade(parsed.summary,parsed.years)===grade,'legacy grade preserved');
  }
  const academicDetails=academic.parseAcademicDetails(btech.description);
  check(academicDetails.status==='Currently pursuing B.Tech 2nd Year','current academic status');
  check(academicDetails.details.startsWith('Focusing on Core Computer Science'),'original academic description retained');
  check(academic.formatAcademicDetails(academicDetails.details,academicDetails.status)===btech.description,'academic details round-trip');
  check(academic.parseAcademicDetails(academic.formatAcademicDetails('Typing details ','Typing status ')).status==='Typing status ','status editor retains typed spaces');
  check(academic.parseAcademicGrade(academic.formatAcademicGrade('Typing summary ',[])).summary==='Typing summary ','grade editor retains typed spaces');
  const React=require('react'); const {renderToStaticMarkup}=require('react-dom/server');
  const {EducationGradeEditor,EducationDetailsEditor}=loadSource('components/admin/EducationFields.tsx');
  const editorHtml=renderToStaticMarkup(React.createElement(EducationGradeEditor,{value:btech.grade,onChange:()=>{}}));
  check(editorHtml.includes('Year 1 CGPA') && editorHtml.includes('Year 2 status') && editorHtml.includes('value="9.48"'),'admin year-wise fields render saved data');
  check(editorHtml.includes('min="0"') && editorHtml.includes('max="10"') && editorHtml.includes('Add Year 3 result'),'admin CGPA bounds and additional-year control');
  check(renderToStaticMarkup(React.createElement(EducationDetailsEditor,{value:btech.description,onChange:()=>{}})).includes('Currently pursuing B.Tech 2nd Year'),'admin academic status field');
  const Education=loadSource('components/Education.tsx').default;
  const educationHtml=renderToStaticMarkup(React.createElement(Education,{education:sourceData.education}));
  check(educationHtml.includes('First year CGPA') && educationHtml.includes('9.48') && educationHtml.includes('Currently pursuing B.Tech 2nd Year'),'public performance card and current status');
  check(educationHtml.includes('98.8%') && educationHtml.includes('9.2 CGPA'),'earlier qualifications retain grades');
  start(); await ready();
  check((await call('/api/admin/analytics')).res.status===401,'visitor analytics require administrator');
  for (const section of ['projects','certificates','achievements','skills','education','experience','gallery','about','socials']) {
    for (const method of section === 'about' || section === 'socials' ? ['PUT'] : ['POST','PUT','DELETE']) {
      check((await call(`/api/portfolio/${section}`,method,method==='DELETE'?undefined:{})).res.status===401,`unauthorized ${section} ${method}`);
    }
  }
  for (const method of ['GET','PATCH','DELETE']) check((await call('/api/admin/messages',method,method==='PATCH'?{}:undefined)).res.status===401,`private messages ${method}`);
  check((await call('/api/admin/reorder','POST',{})).res.status===401,'private reorder');
  check((await call('/api/upload','POST',{})).res.status===401,'private upload');
  const redirect=await fetch(`${base}/admin/dashboard/projects/`,{redirect:'manual'});
  check(redirect.status===307 && redirect.headers.get('location').includes('/admin/login'),'server-side dashboard guard');
  check((await call('/api/admin/login','POST',{password:'incorrect-test-value'})).res.status===401,'invalid login rejected');
  await login();
  const beforeAnalytics=(await call('/api/admin/analytics','GET',undefined,true)).data;
  const sampleUA='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1';
  check((await call('/api/portfolio/views','POST',undefined,false,{'User-Agent':sampleUA,'x-vercel-ip-country':'US'})).res.ok,'record anonymous visit');
  const recorded=(await call('/api/admin/analytics','GET',undefined,true)).data;
  check(recorded.totalViews===beforeAnalytics.totalViews+1,'historical total preserved and incremented');
  check(recorded.recordedVisits===beforeAnalytics.recordedVisits+1,'visit details appended');
  const visit=recorded.visits[0];
  check(visit.device==='Mobile' && visit.browser==='Safari' && visit.os==='iOS / iPadOS','visitor device browser and OS classification');
  check(Number.isFinite(Date.parse(visit.visitedAt)) && visit.country===null,'timestamp recorded and untrusted local geography ignored');
  check(!('ip' in visit) && !('userAgent' in visit),'raw IP and full agent not persisted');
  await call('/api/portfolio/views','POST',undefined,false,{DNT:'1'});
  check((await call('/api/admin/analytics','GET',undefined,true)).data.recordedVisits===recorded.recordedVisits,'Do Not Track suppresses visit detail');
  await call('/api/portfolio/views','POST',undefined,false,{'Sec-GPC':'1'});
  check((await call('/api/admin/analytics','GET',undefined,true)).data.recordedVisits===recorded.recordedVisits,'Global Privacy Control suppresses visit detail');
  check(!('visits' in (await call('/api/portfolio/views')).data),'public counter never returns visit details');
  check(!JSON.stringify((await call('/api/portfolio')).data).includes(visit.id),'aggregate portfolio excludes private analytics');
  const analyticsModule=loadSource('lib/analytics.ts');
  check(analyticsModule.describeDevice('Mozilla/5.0 (Windows NT 10.0) Chrome/130.0 Safari/537.36 Edg/130.0').browser==='Edge','Edge identified before Chrome');
  const paginated=analyticsModule.analyticsPage(Array.from({length:55},(_,i)=>({...visit,id:String(i)})),new URLSearchParams('page=2&device=Mobile'));
  check(paginated.page===2 && paginated.visits.length===5,'analytics pagination and device filter');
  for (const section of ['',...Object.keys({projects:1,certificates:1,achievements:1,skills:1,education:1,experience:1,gallery:1,about:1,socials:1,messages:1})]) {
    const page=await fetch(`${base}/admin/dashboard/${section ? section+'/' : ''}`,{headers:{Cookie:cookie},redirect:'manual'});
    check(page.ok,`authorized dashboard ${section || 'overview'}`);
  }
  const jwt = require('jsonwebtoken');
  const forged=jwt.sign({role:'admin'},'incorrect-verification-signing-key');
  check((await call('/api/admin/check','GET',undefined,false,{Cookie:`admin_session=${forged}`})).res.status===401,'forged session rejected');
  const expired=jwt.sign({role:'admin'},secret,{expiresIn:-1});
  check((await call('/api/admin/check','GET',undefined,false,{Cookie:`admin_session=${expired}`})).res.status===401,'expired session rejected');
  check((await call('/api/admin/check','GET',undefined,true)).res.ok,'session check');
  check((await call('/api/portfolio/projects','POST',{title:'x',shortDescription:'x',liveUrl:'javascript:alert(1)'},true)).res.status===400,'unsafe URL rejected');
  check((await call('/api/portfolio/projects','POST',{title:'x'},true)).res.status===400,'required fields validated');
  check((await call('/api/portfolio/projects','POST',{title:'x',shortDescription:'x',inventedField:1},true)).res.status===400,'schema extensions rejected');
  check((await call('/api/portfolio/about','PUT',{},true,{ Origin:'https://other.example' })).res.status===403,'cross-site write rejected');
  const fixtures={
    projects:{title:'Verification project',shortDescription:'Integration test',technologies:['Python']},
    certificates:{title:'Verification certificate',issuer:'Test issuer'}, achievements:{title:'Verification award'},
    skills:{name:'Verification skill',category:'Test'},education:{institution:'Verification institution',degree:'Test qualification',grade:academic.formatAcademicGrade('',[{year:1,status:'Completed',cgpa:'9.48'},{year:2,status:'Currently pursuing',cgpa:''}])},
    experience:{organization:'Verification organization',position:'Test role'},gallery:{title:'Verification photo',image:'/uploads/anushka-profile.png'},
  };
  const retained=[];
  for (const [section,fixture] of Object.entries(fixtures)) {
    const created=await call(`/api/portfolio/${section}`,'POST',fixture,true);
    check(created.res.ok && created.data.id,`${section} add`);
    const item=created.data;
    const initiallyPublic=(await call(`/api/portfolio/${section}`)).data.some(record=>record.id===item.id);
    check(initiallyPublic===['education','experience'].includes(section),`${section} initial publication policy`);
    item.description = ['certificates','achievements','education','experience'].includes(section) ? 'Updated integration content' : item.description;
    if (item.description === undefined) delete item.description;
    if ('status' in item) item.status='published';
    if ('visible' in item) item.visible=true;
    if (section==='projects') { item.fullDescription='Verified case study'; item.features=['Verified feature']; }
    if (section==='education') {
      item.grade=academic.formatAcademicGrade('',[{year:1,status:'Completed',cgpa:'9.49'},{year:2,status:'Currently pursuing',cgpa:''}]);
      item.description=academic.formatAcademicDetails(item.description,'Updated academic status verification');
    }
    check((await call(`/api/portfolio/${section}`,'PUT',item,true)).res.ok,`${section} edit and publish`);
    check((await call(`/api/portfolio/${section}`)).data.some(record=>record.id===item.id),`${section} published API integration`);
    if ('status' in item || 'visible' in item) {
      const privateItem={...item,...('status' in item ? {status:'draft'} : {visible:false})};
      check((await call(`/api/portfolio/${section}`,'PUT',privateItem,true)).res.ok,`${section} unpublish`);
      check(!(await call(`/api/portfolio/${section}`)).data.some(record=>record.id===item.id),`${section} hidden after unpublish`);
      const privateHtml=await (await fetch(`${base}/`)).text();
      check(!privateHtml.includes(fixture.title || fixture.name),`${section} draft excluded from public HTML`);
      check((await call(`/api/portfolio/${section}`,'PUT',item,true)).res.ok,`${section} republish`);
    }
    const html=await (await fetch(`${base}/`)).text();
    check(html.includes(fixture.title || fixture.name || fixture.institution || fixture.organization),`${section} published public page`);
    if (section==='education') {
      check(html.includes('9.49') && html.includes('Updated academic status verification'),'saved education CGPA and status render dynamically');
      check((await call('/api/portfolio/education')).data.find(record=>record.id===item.id).grade===item.grade,'year-wise CGPA persisted through existing API');
    }
    if (['projects','certificates','achievements'].includes(section)) {
      const all=(await call(`/api/portfolio/${section}`,'GET',undefined,true)).data;
      const ids=[...all.map(record=>record.id)].reverse();
      check((await call('/api/admin/reorder','POST',{section,ids},true)).res.ok,`${section} reorder`);
      check((await call(`/api/portfolio/${section}`,'GET',undefined,true)).data[0].id===ids[0],`${section} saved order`);
    }
    retained.push([section,item]);
  }
  for (const section of ['about','socials']) {
    const current=(await call(`/api/portfolio/${section}`,'GET',undefined,true)).data;
    if (section==='about') { current.name='Verification portfolio owner'; current.title='Verification professional title'; current.shortBio='Verification biography'; current.fullBio='Verification full biography'; current.careerGoal='Verification career direction'; current.currentInterests=['Verification learning topic']; }
    else { current.email='verification@example.com'; current.linkedin='https://example.com/verified-linkedin'; current.github='https://example.com/verified-github'; current.resumeUrl='/uploads/resume-anushka-tatapudi.pdf'; }
    check((await call(`/api/portfolio/${section}`,'PUT',current,true)).res.ok,`${section} update`);
    const html=await(await fetch(`${base}/`)).text();
    if (section==='about') {
      check(html.includes('Verification professional title') && html.includes('Verification biography') && html.includes('Verification full biography'),'profile text appears publicly');
      check(html.includes('Verification learning topic') && html.includes('Verification career direction'),'learning topics and career goal appear publicly');
      check(/<header[\s\S]*?<\/header>/.exec(html)?.[0].includes(current.name) && /<footer[\s\S]*?<\/footer>/.exec(html)?.[0].includes(current.name),'updated profile name appears in public navigation and footer');
    } else check(html.includes('mailto:verification@example.com') && html.includes('https://example.com/verified-linkedin') && html.includes('https://example.com/verified-github'),'saved social links appear publicly');
  }
  async function upload(name,type,bytes,expected) {
    const form=new FormData();form.append('file',new Blob([bytes],{type}),name);
    const response=await fetch(`${base}/api/upload/`,{method:'POST',headers:{Cookie:cookie,Origin:new URL(base).origin},body:form});
    check(response.status===expected,`upload ${name}: ${expected}`);
    return response.ok ? response.json() : null;
  }
  const image=await upload('test.png','image/png',fs.readFileSync(path.join(root,'public/uploads/anushka-profile.png')),200);
  const pdf=await upload('test.pdf','application/pdf',fs.readFileSync(path.join(root,'public/uploads/resume-anushka-tatapudi.pdf')),200);
  const project=retained.find(([section])=>section==='projects')[1];
  project.image=image.url;
  check((await call('/api/portfolio/projects','PUT',project,true)).res.ok,'save uploaded project image');
  const profile=(await call('/api/portfolio/about','GET',undefined,true)).data;
  profile.profileImage=image.url;
  check((await call('/api/portfolio/about','PUT',profile,true)).res.ok,'save uploaded profile image');
  const socials=(await call('/api/portfolio/socials','GET',undefined,true)).data;
  socials.resumeUrl=pdf.url;
  check((await call('/api/portfolio/socials','PUT',socials,true)).res.ok,'save uploaded resume');
  const mediaHtml=await(await fetch(`${base}/`)).text();
  check(mediaHtml.includes(image.url) && mediaHtml.includes(pdf.url),'saved uploaded images and resume appear in public HTML');
  await upload('test.svg','image/svg+xml',Buffer.from('<svg/>'),400);
  await upload('fake.png','image/png',Buffer.from('not an image'),400);
  await upload('test.jpg','image/jpeg',fs.readFileSync(path.join(root,'public/uploads/anushka-profile.jpg')),200);
  await upload('test.webp','image/webp',Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA','base64'),200);
  await upload('large.pdf','application/pdf',Buffer.alloc(5*1024*1024+1),413);
  check((await fetch(`${base}${image.url}`)).ok && (await fetch(`${base}${pdf.url}`)).ok,'uploaded files are accessible');
  check((await call('/api/contact','POST',{name:' ',email:'invalid',subject:'x',message:'x'})).res.status===400,'contact validation');
  check((await call('/api/contact','POST',{name:'Verification sender',email:'test@example.com',subject:'Verification',message:'Integration test only'})).res.ok,'contact persistence');
  const messages=(await call('/api/admin/messages','GET',undefined,true)).data.messages;
  const message=messages.find(item=>item.subject==='Verification');
  check(!!message,'contact appears in dashboard');
  check((await call('/api/admin/messages','PATCH',{id:message.id,read:true},true)).res.ok,'message read update');
  const publicData=(await call('/api/portfolio')).data;
  check(!('messages' in publicData) && !('views' in publicData),'public response excludes private records');
  check((await call('/api/admin/logout','POST')).res.headers.get('set-cookie').includes('admin_session=;'),'logout clears session cookie');
  cookie='';
  check((await call('/api/admin/check')).res.status===401,'logged out access denied');
  await stop();start();await ready();await login();
  for (const [section,item] of retained) check((await call(`/api/portfolio/${section}`,'GET',undefined,true)).data.some(record=>record.id===item.id),`${section} survives logout and application restart`);
  check(fs.existsSync(path.join(runtime,'public',image.url)) && fs.existsSync(path.join(runtime,'public',pdf.url)),'uploads survive restart');
  for (const [section,item] of retained) {
    const response=await fetch(`${base}/api/portfolio/${section}/?id=${item.id}`,{method:'DELETE',headers:{Cookie:cookie}});
    check(response.ok,`${section} delete test record`);
    check(!(await call(`/api/portfolio/${section}`,'GET',undefined,true)).data.some(record=>record.id===item.id),`${section} deletion persisted`);
  }
  check((await fetch(`${base}/api/admin/messages/?id=${message.id}`,{method:'DELETE',headers:{Cookie:cookie}})).ok,'message delete');
  for (let index=0;index<10;index++) await call('/api/admin/login','POST',{password:'incorrect-test-value'});
  check((await call('/api/admin/login','POST',{password:'incorrect-test-value'})).res.status===429,'login abuse limited');
  const currentData=JSON.parse(fs.readFileSync(path.join(root,'data/db.json'),'utf8'));
  const withoutAnalytics = data => { const { views, ...content } = data; return JSON.stringify(content); };
  if (withoutAnalytics(currentData)!==withoutAnalytics(originalData)) console.log('Live workspace sections changed during testing:',Object.keys(originalData).filter(key=>key!=='views' && JSON.stringify(originalData[key])!==JSON.stringify(currentData[key])).join(', '));
  check(withoutAnalytics(currentData)===withoutAnalytics(originalData),'workspace portfolio records unchanged');
  check((currentData.views?.count || 0)>=(originalData.views?.count || 0),'workspace view analytics were not reset');
  console.log(`\n${passed} checks passed. Disposable server: ${base}/`);
  if (process.argv.includes('--keep-alive')) {
    await stop();
    fs.writeFileSync(path.join(runtime,'data/db.json'),JSON.stringify(originalData,null,2));
    start(); await ready();
    console.log('Clean disposable copy ready for browser review.');
    await new Promise(()=>{});
  }
}
main().catch(error=>{console.error(error);console.error(logs.slice(-6000));process.exitCode=1;}).finally(stop);
