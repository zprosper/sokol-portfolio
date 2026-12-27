// Browser-only demo data. All addresses are reserved for documentation (RFC 5737).
// No network APIs, system information, telemetry, or remote service are accessed.
(()=>{
const realFetch=window.fetch.bind(window);
const apps=['chrome.exe','msedge.exe','Code.exe','OneDrive.exe','Teams.exe','python.exe','svchost.exe','steam.exe','firefox.exe','Unidentified process'];
const locations=[['Seattle, United States',47.61,-122.33],['Frankfurt, Germany',50.11,8.68],['London, United Kingdom',51.51,-0.13],['Tokyo, Japan',35.68,139.69],['Sydney, Australia',-33.87,151.21],['Toronto, Canada',43.65,-79.38],['Paris, France',48.86,2.35],['Singapore',1.35,103.82]];
let tick=0,running=true,acks=new Set();const started=Date.now()-3600000;
const stamp=(offset=0)=>new Date(started+offset*5000).toISOString();
const connections=Array.from({length:46},(_,i)=>{
 const app=apps[i%apps.length],remote=`203.0.113.${10+i}:443`,local=`192.0.2.${10+i%20}:${50000+i}`;
 return {key:`demo-${i}`,application:app,protocol:i%7===0?'UDP':'TCP',local,remote,status:i%9===0?'LISTEN':i%7===0?'NONE':'ESTABLISHED'};
});
const coords=connections.map((c,i)=>({remote:c.remote,lat:locations[i%locations.length][1],lon:locations[i%locations.length][2],city:locations[i%locations.length][0].split(',')[0],country:locations[i%locations.length][0].split(', ').slice(1).join(', ')||'Singapore'}));
function rows(){const seen=stamp(0),last=new Date().toISOString();const history=connections.map((c,i)=>[c.application,c.protocol,c.local,c.remote,c.status,seen,last,10+i%23]);const grouped=apps.map((a,i)=>[a,4+i%3,60+i*13,4+i%3,seen,last]);
const destinations=connections.slice(0,18).map((c,i)=>[c.application,c.remote,seen,last,5+i,acks.has(c.application+'|'+c.remote)?'Yes':'']);
const destination_intelligence=connections.slice(0,20).map((c,i)=>[c.remote,1,8+i,seen,last]);
const behavior=connections.slice(0,22).map((c,i)=>[c.application,c.remote,4+i%10,20+i,4+i%10]);
return {history,apps:grouped,destinations,interfaces:[['Demo adapter','192.0.2.10 (documentation address)']],destination_intelligence,baselines:[['Demo day',tick,42,34,46]],behavior,sessions:[[seen,'',tick,running?'RUNNING':'PAUSED',tick*5,last]]};}
const land=[
[[-168,70],[-130,71],[-115,55],[-96,49],[-80,25],[-98,15],[-117,32],[-130,50]],
[[-82,12],[-67,10],[-50,-2],[-35,-10],[-48,-55],[-70,-55],[-80,-15]],
[[-12,36],[5,58],[25,70],[60,55],[95,70],[145,53],[165,45],[140,15],[105,5],[75,8],[50,28],[33,30],[25,45],[10,40]],
[[-18,36],[33,32],[50,12],[42,-10],[20,-35],[12,-35],[-2,-10]],
[[112,-12],[153,-12],[154,-38],[115,-36]],
[[-53,83],[-20,80],[-38,60],[-58,62]]
];
function result(body,status=200){return Promise.resolve(new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}}));}
window.fetch=(url,options={})=>{
 const path=String(url);if(path==='/land.json')return result(land);
 if(path==='/api/toggle'){running=!running;return result({running});}
 if(path==='/api/state'){if(running)tick++;return result({connections:connections.slice(0,running?46:46),applications:apps.length,destinations:connections.length,scans:tick,last_scan_at:new Date().toISOString(),locations:coords,geoip_source:'SIMULATED geolocation',running,error:null});}
 if(path==='/api/dashboard')return result(rows());
 if(path==='/api/destinations/acknowledge'){let body={};try{body=JSON.parse(options.body||'{}')}catch{}acks.add(body.application+'|'+body.remote);return result({ok:true});}
 if(path==='/api/protection/status')return result({healthy:true,backup_count:0,last_backup:null,due:false,backup_directory:'Demo only; no files written',backups:[]});
 if(path.startsWith('/api/protection/'))return result({ok:false,error:'Unavailable in browser demo. Backups operate in the Windows application.'});
 return realFetch(url,options);
};
})();
