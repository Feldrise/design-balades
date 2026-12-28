const {launch}=require('./lib');const fs=require('fs'),path=require('path'),http=require('http');
const R=JSON.parse(fs.readFileSync('../mock-rambles.json'));const W='../web';
const mt={'.html':'text/html','.js':'text/javascript','.json':'application/json','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png','.ttf':'font/ttf','.otf':'font/otf'};
http.createServer((q,r)=>{let p=path.join(W,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!fs.existsSync(p)||fs.statSync(p).isDirectory())p=W+'/index.html';r.writeHead(200,{'content-type':mt[path.extname(p)]||'application/octet-stream'});r.end(fs.readFileSync(p))}).listen(8123);
const N=[['Claire','Exemple'],['Tom','Exemple'],['Nadia','Modèle'],['Hugo','Modèle'],['Inès','Fictive'],['Paul','Fictif'],['Lucie','Démo'],['Marc','Démo'],['Anna','Test'],['Louis','Test']];
let pid=1;const res=(id,rid,status,k,n,paid)=>{const r=R.find(x=>x.id==rid);const ps=N.slice(k,k+n).map(([a,b],i)=>({id:pid++,first_name:a,last_name:b,price_label:r.prices[i%2?1:0].label,price_amount:r.prices[i%2?1:0].amount,is_booker:i==0,present:null}));const e=ps.reduce((s,p)=>s+p.price_amount*100,0);
 return{id,created_at:'2026-12-20T10:00:00Z',updated_at:'2026-12-20T10:00:00Z',ramble_id:rid,user_id:40+id,contact_email:N[k][0].toLowerCase().normalize('NFD').replace(/[^a-z]/g,'')+'@example.com',contact_phone:null,status,participants:ps,estimated_amount:e,amount_paid:paid?e:0,amount_due:paid?0:e,has_successful_payment:!!paid,payments:[],ramble:{title:r.title,date:r.date,location:r.location}}};
const RES=[res(1,122,'pending',0,2),res(2,122,'confirmed',2,2,1),res(3,122,'confirmed',4,2),res(4,122,'waiting_list',6,3),res(5,122,'cancelled',9,1),res(6,123,'confirmed',4,2,1),res(7,123,'pending',7,3)];
const user={id:1,email:'demo@example.com',roles:['admin'],permissions:['create:ramble','update:ramble','delete:ramble','view:all-registrations']};
const gv={manage:true,offer:true};
const api=(m,u)=>{const p=u.pathname.replace('/api/v1','');let x;
 if(p=='/authentication/me')return user;if(p=='/rambles')return R.filter(r=>!u.searchParams.get('zone')||r.zone==u.searchParams.get('zone'));
 if(x=p.match(/^\/rambles\/(\d+)$/))return R.find(r=>r.id==x[1]);if(p=='/guides/me')return R[0].guides[0];if(p=='/guides')return [...new Map(R.flatMap(r=>r.guides).map(g=>[g.id,g])).values()];
 if(p=='/gift-vouchers/availability')return{available:true};if(p=='/gift-vouchers/access')return gv;
 if(p=='/reservations/admin'){const id=u.searchParams.get('ramble_id');const s=RES.filter(r=>!id||r.ramble_id==id);return{reservations:s,total:s.length,page:1,per_page:500,total_pages:1}}
 if(p=='/reservations')return RES.slice(0,1);if(x=p.match(/^\/reservations\/(\d+)$/))return RES.find(r=>r.id==x[1]);
 if(p=='/gift-vouchers')return[];return null};
const pages=[['accueil','/',0],['programme','/balades',0],['balade','/balades/122',0],['reserver','/balades/122/reserver',0],['reservation','/mes-reservations/1',1],['bon-cadeau','/bon-cadeau',0],['guide-balades','/admin',1],['guide-balade','/admin/balade/122',1],['guide-reservations','/admin/reservations',1]];
const only=process.argv[2]&&process.argv[2].split(',');
(async()=>{const b=await launch();for(const w of [1440,390])await Promise.all([0,1,2].map(async k=>{for(const [n,u,auth] of pages.filter((_,i)=>i%3==k)){if(only&&!only.includes(n))continue;
 for(const tall of [0,1]){const c=await b.newContext({viewport:{width:w,height:tall?3000:(w>1000?900:844)},locale:'fr-FR',timezoneId:'Europe/Paris'});
 if(auth)await c.addInitScript(v=>localStorage.setItem('flutter.authed_user',v),JSON.stringify(JSON.stringify({user,token:'demo'})));
 const g=await c.newPage();await g.route(u=>u.hostname!='localhost',async r=>{const q=new URL(r.request().url());const h={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'};
 if(q.hostname.startsWith('api.')){if(r.request().method()=='OPTIONS')return r.fulfill({status:204,headers:h});
  if(q.pathname.startsWith('/uploads/ramble/')){const f='../covers/'+path.basename(q.pathname);return fs.existsSync(f)?r.fulfill({path:f,headers:h}):r.fulfill({status:404,headers:h})}
  const d=r.request().method()=='GET'?api('GET',q):null;if(!d)console.log('non simulé',r.request().method(),q.pathname);return r.fulfill({status:d?200:404,headers:h,contentType:'application/json',body:JSON.stringify(d||{error:'x'})})}
 if(/gstatic|googleapis/.test(q.hostname))return r.continue();return r.abort()});
 await g.goto('http://localhost:8123'+u);await g.waitForTimeout(5500);await g.screenshot({path:`../cap/app-${n}-${w}${tall?'-long':''}.png`});await c.close()}}}));await b.close();process.exit()})()
