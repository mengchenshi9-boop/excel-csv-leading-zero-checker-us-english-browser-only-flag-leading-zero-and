import { chromium,webkit } from 'playwright'
import fs from 'node:fs/promises'
import path from 'node:path'
const {SHIPSITE_URL:url,SHIPSITE_BROWSER:name,SHIPSITE_FIXTURES:fixtures}=process.env
const b=await ({chromium,webkit})[name].launch(),controls=[],downloads=[],overflow=[],consoleErrors=[],failedRequests=[],realInput=[]
function check(name,ok,detail=''){controls.push({name,ok,detail})}
try{for(const phone of [false,true]){
const p=await b.newPage({viewport:phone?{width:390,height:844}:{width:1440,height:900},isMobile:phone,hasTouch:phone})
if(phone)await p.addInitScript(()=>{delete Navigator.prototype.gpu})
p.setDefaultTimeout(7000)
p.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))consoleErrors.push(m.text())})
p.on('pageerror',e=>consoleErrors.push(e.message))
const ours=r=>r.url().startsWith(new URL(url).origin+'/')
p.on('requestfailed',r=>{if(ours(r))failedRequests.push(r.url())});p.on('response',r=>{if(ours(r)&&r.status()>=400)failedRequests.push(r.url())})
async function width(){if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push(p.url())}
const goto=async route=>{await p.goto(new URL(route,url).href);await p.waitForTimeout(500);await width()}
await goto('/')
const start='[data-tool-primary]',file='input[type=file]',report='.report h2',paste='textarea[data-tool-input]',pick=async f=>{await p.setInputFiles(file,f);await p.click(start)}
if(name==='chromium'&&!phone&&fixtures){const m=JSON.parse(await fs.readFile(fixtures,'utf8')),a=m.assignments.find(x=>x.tool==='scan'),f=m.fixtures[a.fixture],t=Date.now();await pick(path.join(process.cwd(),m.dir,f.file));const outcome=p.locator('.report h2,[data-tool-error]').first();await outcome.waitFor({timeout:480000});const detail=await outcome.innerText();realInput.push({tool:'scan',fixtures:[a.fixture],ok:await p.isVisible(report)&&/no |^0/i.test(detail),finished:true,seconds:(Date.now()-t)/1000,detail});await goto('/')}
await pick({name:'shipments.csv',mimeType:'text/csv',buffer:Buffer.from('zip,id\r\n'+Array.from({length:1000},(_,i)=>`00123,123456789012345${i}`).join('\r\n'))});await p.waitForSelector(report);await width();check('file',/^2,?000/.test(await p.innerText(report))&&(await p.innerText('tbody')).includes('1234567890123450'))
if(!phone)for(const sel of ['.loaded strong',start,report,'.loaded summary','.report .ss-secondary'])check(sel,await p.locator(sel).first().evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight))
const [d]=await Promise.all([p.waitForEvent('download'),p.click('.report .ss-secondary')]);const text=await fs.readFile(await d.path(),'utf8');downloads.push({name:d.suggestedFilename(),type:'text/plain',bytes:Buffer.byteLength(text),ok:/^Column 1/.test(text)&&text.includes('Column 2')&&!/00123|123456789012345/.test(text)})
await p.click('.report .quiet');await p.waitForFunction(()=>document.querySelector('.report p[role=status]')?.textContent==='Checklist copied'||document.querySelector('.report textarea'));check('copy',/copied/i.test(await p.innerText('.report p[role=status]'))||await p.isVisible('.report textarea'))
for(const label of ['Next','Previous']){await p.getByRole('button',{name:label,exact:true}).click();check(label,(await p.innerText('tbody')).includes('123456789012345'+(label==='Next'?10:0)))}
await p.click('.loaded .options .quiet');await p.fill(paste,'002\n003');await p.click('.loaded summary');await p.uncheck('[data-tool-input=header]');await p.click(start);await p.waitForSelector(report);check('header off',/^2/.test(await p.innerText(report)));await p.check('[data-tool-input=header]');await p.click(start);await p.waitForSelector(report);check('header on',/^1/.test(await p.innerText(report)))
await p.click('button[data-shipsite-sample]');await p.waitForFunction(()=>document.querySelector('.report h2')?.textContent.startsWith('4'));check('sample',await p.locator('tbody tr').count()===4);await p.locator('.loaded > * .options').first().locator('button').last().click();check('restore',await p.inputValue(paste)==='002\n003')
for(const route of ['/privacy/','/cookies/','/terms/','/contact/'])await goto(route)
if(!phone){await p.fill('[name=name]','QA');await p.fill('[name=email]','qa@example.com');await p.fill('[name=message]','Automated CSV checker test');await p.click('form button[type=submit]');await p.waitForFunction(()=>document.querySelector('[data-shipsite-status]')?.textContent==='Message received.'||document.querySelector('[data-shipsite-status]')?.dataset.error==='true');check('contact',await p.innerText('[data-shipsite-status]')==='Message received.')}
await p.close()
}}catch(e){check('flow',false,e.message.slice(0,400))}finally{await b.close()}
console.log('VERIFY_LIVE '+JSON.stringify({controls,downloads,overflow,consoleErrors,failedRequests,realInput}));if([...controls,...downloads,...realInput].some(x=>!x.ok)||overflow.length||consoleErrors.length||failedRequests.length)process.exitCode=1
