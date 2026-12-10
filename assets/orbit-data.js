/* ORVANTA Orbit data + physics (ported from the original Stark Orbit, unchanged maths) */
'use strict';
const D2R=Math.PI/180;
const LAND=[
[[-168,66],[-162,70],[-156,71.3],[-140,69.6],[-128,70],[-115,68.5],[-95,68],[-85,70],[-82,64],[-90,63],[-94,59],[-92,57],[-82,55],[-79,52],[-78,58],[-70,61],[-64,60],[-61,56],[-56,52],[-60,47],[-66,45],[-70,43],[-70,41.5],[-74,40.5],[-76,38],[-76,35],[-81,31.5],[-80,27],[-80.5,25.2],[-82,26.5],[-83,29.5],[-85,30],[-89,30],[-94,29.5],[-97,27.5],[-97.5,25],[-97,21],[-95,18.5],[-91,19],[-90.5,21],[-87,21.5],[-88,16],[-83.5,15],[-83.5,11],[-79.5,9],[-77.5,8],[-80,7.5],[-83,8.5],[-86,11.5],[-88,13.3],[-92,14.5],[-95,16],[-98,16.5],[-103,18.5],[-105.5,20.5],[-105.5,23],[-109,25.5],[-112,29],[-114.5,31.5],[-112,27],[-110,23],[-112,24.5],[-114,27.5],[-115.5,30],[-117,32.5],[-118.5,34],[-120.5,34.5],[-122.5,37.5],[-124,40.5],[-124,46],[-124.7,48.4],[-123,49],[-127,50.5],[-130,54.5],[-133,57.5],[-137,58.5],[-140,59.8],[-146,60.5],[-150,59.5],[-152,58],[-156,57.5],[-158,56],[-162,55],[-158,58.5],[-162,58.7],[-164.5,60.5],[-165,62.5],[-161,64.5],[-166,65]],
[[-73,78],[-60,82],[-30,83.5],[-12,81.5],[-18,76],[-20,70],[-26,68.5],[-32,68],[-40,65],[-43,60],[-48,61],[-52,64.5],[-54,68],[-56,72],[-66,76]],
[[-90,74],[-78,73],[-68,70],[-62,66.5],[-66,62],[-75,64],[-80,68],[-86,70]],
[[-120,76],[-100,79],[-80,83],[-62,82],[-75,77],[-95,74],[-112,72.5],[-120,72],[-125,74]],
[[-77.5,8],[-72,12],[-63,10.7],[-60,8.5],[-57,6],[-52,5],[-50,1],[-48,-1],[-44,-2.5],[-38,-4],[-35,-7],[-35,-9.5],[-37.5,-12.5],[-39,-17],[-40.5,-21],[-42,-23],[-46,-24],[-48.5,-26],[-48.5,-28.5],[-51,-31],[-53,-34],[-57,-35],[-57.5,-38],[-62,-39],[-65,-41],[-64,-43],[-66,-46.5],[-68,-50],[-69,-52],[-68.5,-54.5],[-72,-53.5],[-75,-51],[-74,-46],[-73.5,-41],[-73.5,-37],[-71.5,-32],[-71.3,-27],[-70.5,-23],[-70.2,-18.5],[-72,-17],[-76,-14],[-77.5,-11.5],[-79.5,-7.5],[-81,-6],[-80.5,-3],[-80,-.5],[-80,1],[-78.5,2],[-77.5,4],[-77.4,7]],
[[-9.5,43.5],[-9,38.7],[-8.9,37],[-6,36.2],[-2.2,36.7],[0,38.8],[3.2,41.9],[5,43.3],[7.5,43.8],[10,44],[12.5,41.8],[15.7,38],[16.5,39.5],[18.5,40.2],[16,41.5],[13.5,43.6],[12.3,45.3],[13.8,45.7],[15,44],[19,42],[19.5,40],[21.3,37.8],[23,36.5],[24,38],[22.8,40.5],[26.3,40],[26.5,38.5],[27.3,37],[28.5,36.7],[30.5,36.3],[32.5,36.1],[36,36.8],[35.9,35],[35,33],[34.3,31.3],[34.9,29.5],[36.5,26],[39,21.5],[42.5,16],[43.3,12.7],[45,12.8],[48.5,14],[52,15.5],[55.5,17.5],[57.5,19],[59.8,22.5],[58.5,23.7],[56.4,26.4],[56,24.2],[53,24.1],[51.5,24.5],[50.8,26],[49.5,27],[48,29.5],[49,30.3],[50.5,29.8],[51.5,28],[54,26.6],[57,25.7],[59,25.4],[61.5,25.1],[64,25.3],[66.5,25.4],[67.5,24],[68.7,23.2],[70,22],[72.6,21.2],[72.9,19],[73.5,16],[74.5,13.5],[75.5,11],[76.5,8.6],[77.5,8],[78.2,8.9],[79.3,10.3],[79.9,12.5],[80.3,15.8],[82.3,16.6],[85,19.5],[87,21.5],[89,21.8],[91.8,22.4],[92.4,20.7],[94.4,18.4],[94.3,16],[97.5,16.5],[98.3,13],[98.5,10],[98.3,8],[100.3,6],[100.5,3.5],[101.3,2.8],[103.5,1.3],[104.2,1.4],[103.4,4.2],[103,5.6],[101,7],[100,9.3],[99.2,10.4],[100,12.9],[100.9,13.4],[102.5,12],[104.7,10.5],[105,8.6],[106.7,10.4],[109,11.5],[109.3,13.5],[108.3,16],[106.5,17.7],[105.7,19],[106.7,20.7],[108.5,21.6],[110,21],[110.4,20.3],[111,21.5],[113.5,22.2],[116.5,22.9],[118.5,24.5],[119.8,26],[121.5,28.5],[122,30],[121,31.7],[120.5,33.5],[119.2,35],[120.5,36.3],[122.5,37.2],[121,37.8],[118.5,38],[117.7,39],[119,39.8],[121.3,40.9],[122.2,40.4],[121.6,39],[123.5,39.8],[125,39.6],[125.4,37.7],[126.6,37],[126.5,34.5],[128.5,35],[129.4,36],[129.5,37.4],[128.4,38.6],[127.5,39.8],[129.7,41],[130.6,42.4],[132.3,43.3],[135,43.5],[137.7,45.8],[140.4,48.5],[140.5,51],[141.4,52.4],[139.9,54],[136.8,54.6],[137.5,56],[142,59],[146,59.3],[151,59.1],[154,59.5],[156,57.5],[156.5,51.2],[160,53.5],[162,56],[163,58],[164,60],[166,60.3],[170,60],[173,61.7],[177,62.5],[179.9,64.7],[179.9,68.9],[175,69.8],[169,69.8],[160.5,70],[156,71],[150,71.5],[142,72.7],[139,71.6],[133,71.4],[128.5,72.8],[126,73.5],[118,73.5],[113,73.7],[110,73.8],[107,76.5],[104,77.7],[100,76.3],[96,75.9],[91,75],[87,74.6],[86.5,73.6],[80.5,73.6],[80,72.3],[76,72.3],[73,71.6],[70,73],[68,69],[66,69.3],[60,69.8],[57,68.5],[53.5,68.5],[48,67.5],[44,68.4],[43.5,66.2],[40,66.5],[41,64],[37.5,63.8],[35,64.4],[33,66.5],[38,66.1],[41,67.5],[40,68],[33,69.3],[28,71],[24,71],[19,70],[15,68.7],[12.6,66],[10.5,64],[8,63],[5,62],[5,59],[6,58],[8,58],[10.5,59.2],[11.5,58.5],[12,56],[13,55.5],[14.5,56.2],[16.5,57.5],[16.5,60.5],[17.5,61],[17.5,62.5],[21,64.3],[22,65.7],[25,65.4],[25.3,64.8],[21.3,62.7],[21.5,60.6],[23,59.9],[26.6,60.4],[29.9,60],[28,59.5],[23.4,59.2],[24.1,57.2],[21.4,57.3],[21,55.9],[20,54.4],[16.5,54.6],[14.2,53.9],[11,54],[10.8,56.5],[9.9,57.6],[8.1,56.8],[8.6,55.5],[8.6,53.9],[7,53.5],[4.7,52.9],[3.6,51.4],[1.6,50.9],[1.4,50.1],[-1,49.4],[-1.8,49.7],[-1.5,48.6],[-4.5,48.6],[-4.3,47.8],[-2,47],[-1.2,46],[-1.5,43.4],[-4,43.4],[-8,43.7]],
[[-17,21],[-16.5,24],[-14.5,26.2],[-13,27.7],[-10,29.5],[-9.7,31],[-6.8,34],[-5.9,35.8],[-2,35.1],[1,36.5],[4,36.9],[8.6,36.9],[10.3,37.2],[11,35.6],[10.2,34.3],[11.2,33.2],[15.2,32.3],[19,30.3],[20,31.8],[22,32.9],[25,31.6],[29,30.9],[32,31.3],[34.2,31.3],[34.9,29.5],[33.5,28],[32.5,29.9],[33.8,27.3],[35.5,24],[37.2,21],[38.5,18],[39.7,15.5],[41.5,13.6],[43.3,12.4],[44,10.5],[46,10.7],[51.2,11.8],[51,10.4],[50,7],[48,4.5],[45.5,2],[42,-1],[40,-3.5],[39.2,-6],[39.6,-8],[40.5,-10.5],[40.7,-15],[37,-17.5],[35,-20],[35.5,-23.5],[32.8,-26],[32.5,-28.7],[30,-31.3],[27,-33.7],[23,-34],[20,-34.8],[18.4,-34],[18,-32],[17,-29],[15,-27],[14.5,-23],[12,-18],[11.8,-16],[13.5,-12],[13,-9],[12,-6],[12.2,-5],[9.5,-2],[9,1],[9.6,3.9],[8.5,4.5],[6,4.3],[4.5,6.3],[1.5,6.1],[-2,4.8],[-4.5,5.2],[-7.5,4.4],[-9.3,5.5],[-11.5,6.9],[-13.2,8.5],[-15,10.9],[-16.7,12.5],[-17.2,14.7],[-16.5,16.2],[-16.2,19]],
[[49.3,-12],[50.4,-15.5],[49.5,-17.5],[48,-22],[47,-25],[45,-25.4],[43.6,-23],[43.3,-21.5],[44.4,-19.5],[44,-17],[46,-15.7],[48,-13.8]],
[[-5.7,50],[1.4,51.2],[1.7,52.7],[0,53.5],[-1.5,55],[-2,55.9],[-1.8,57.5],[-3.5,58.6],[-5,58.6],[-6.2,57.5],[-5.5,56],[-4.8,54.8],[-3.2,54.6],[-3,53.3],[-4.6,53],[-4.2,51.6]],
[[-6,52],[-6.2,54],[-7.5,55.3],[-10,54.2],[-10.3,52],[-8,51.5]],
[[-22.5,64],[-21.5,65.5],[-18,66.2],[-14.5,66],[-13.5,65],[-15,64.3],[-18.7,63.4]],
[[130.2,31.3],[131.4,31.4],[132,33.2],[134.6,33.8],[135.5,33.5],[136.9,34.3],[139,34.8],[140.9,35.8],[140.8,38],[142,39.5],[141.4,41.4],[140,40.6],[139.8,38.3],[138.5,37.3],[136.7,37],[136,35.7],[133,35.5],[131,34.4],[130.2,33.5]],
[[140,41.5],[141.2,41.8],[143.3,42],[145.6,43.3],[144.3,44],[141.7,45.4],[141.3,43.2],[140,42.6]],
[[142,46],[143.5,49],[143,53.5],[142,54.3],[141.6,51]],
[[120.2,18.5],[122.3,18.4],[122,16],[124,13],[121.7,13.8],[120.6,14.5],[120,16.5]],
[[122,7],[126.5,7.2],[126,9.5],[124,8.8]],
[[95.3,5.6],[97.5,5.2],[100.5,2],[104,-1],[106,-3],[105.8,-5.8],[104,-5],[102,-4],[100,-1.5],[98.5,1.5]],
[[105.2,-6.8],[108.5,-6.2],[112.5,-6.9],[114.5,-7.8],[112,-8.4],[108,-7.8]],
[[109.6,-1],[110.2,-3],[114.5,-4],[116.5,-3.5],[118.5,1],[119,5],[117.5,7],[116,6.5],[113.5,4],[111,1.7],[109.6,2],[109,0]],
[[119.4,-5.5],[120.5,-5.5],[121,-2],[123.3,-1],[124.5,1.5],[121,1.3],[119.8,0],[119,-3.5]],
[[131,-1],[134,-1],[138,-1.6],[141,-2.6],[145,-4.6],[147.5,-6],[150,-10.5],[147,-10],[144,-7.8],[141,-9],[138,-8.3],[137.5,-5],[134,-4],[132,-2.5]],
[[114,-22],[113.5,-26],[115,-30],[115,-34],[118,-35],[123.5,-33.9],[126,-32.3],[131,-31.5],[135,-34.5],[137.5,-33.2],[138,-35.5],[140,-37.8],[143.5,-38.8],[146.5,-39],[150,-37.5],[150.5,-35],[152.5,-32.5],[153.6,-28.5],[153,-25],[150.5,-22.5],[149,-20.5],[146.3,-19],[145.4,-16],[145.3,-14.5],[143.5,-14],[142.5,-10.7],[141.6,-13],[141.5,-16.5],[140.5,-17.6],[139,-16.8],[136.7,-15.8],[135.5,-14.7],[136.8,-12.2],[133,-11.3],[131,-12.2],[129.5,-14.9],[127.8,-14.2],[125.5,-14.5],[123,-16.4],[121,-19.5],[118.5,-20.3],[116,-20.8]],
[[144.6,-40.7],[148.3,-40.9],[148,-43.2],[146,-43.6]],
[[172.7,-34.4],[174.5,-35.8],[176,-37.5],[178.5,-37.7],[177,-39.5],[175,-41.5],[174.6,-39.8],[173.8,-39.2],[174.6,-37]],
[[172.6,-40.5],[174.3,-41.7],[173,-43.8],[171,-45],[169,-46.6],[166.5,-46],[167,-44.5],[170.5,-42.8]],
[[79.8,9.8],[81.9,7.5],[81.2,6.2],[80,6]],
[[-85,21.9],[-82,23.2],[-77,22],[-74.2,20.2],[-77.5,19.8],[-80,21.7]],
[[-74.4,18.4],[-72.5,19.9],[-69.9,19.6],[-68.4,18.6],[-71,17.8]],
[[11,78.5],[16,80],[27,80.3],[22,78],[16,76.5]],
[[-180,-90],[180,-90],[180,-71],[160,-70],[140,-66.5],[110,-66],[90,-66.5],[70,-68],[60,-67],[30,-69.5],[0,-70.5],[-30,-76],[-45,-78],[-60,-74],[-63,-64],[-58,-63.3],[-70,-69],[-80,-73],[-100,-73],[-120,-74],[-140,-75.5],[-160,-78],[-180,-78]]
];
const HOLES=[[[28,41.3],[28.5,43.5],[30,45.3],[33,44.5],[36.5,45.2],[38.5,47],[39.5,47],[41.5,41.5],[36,41.6],[31,41.1]],[[47,45],[50,46.6],[53,45.5],[51,44],[52.8,41.5],[54,40],[53.5,37.3],[51,36.7],[49,37.6],[49.5,40.2],[47.5,42.5]]];
function inPoly(x,y,poly){let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi+1e-12)+xi))c=!c}return c}
function buildDots(step){const out=[];for(let lat=-88;lat<=88;lat+=step){const ls=step/Math.max(.18,Math.cos(lat*D2R));for(let lon=-180;lon<180;lon+=ls){let land=false;for(const p of LAND)if(inPoly(lon,lat,p)){land=true;break}if(land)for(const h of HOLES)if(inPoly(lon,lat,h)){land=false;break}out.push(lat*D2R,lon*D2R,land?1:0)}}return new Float32Array(out)}
const MU=398600.4418,RE=6378.137,J2=1.08262668e-3;
function gmst(ms){const jd=ms/86400000+2440587.5;let g=(280.46061837+360.98564736629*(jd-2451545))%360;if(g<0)g+=360;return g*D2R}
function sunDir(ms){const d=new Date(ms);const start=Date.UTC(d.getUTCFullYear(),0,0);const doy=(ms-start)/86400000;const dec=23.44*Math.sin(2*Math.PI*(doy-81)/365)*D2R;const hrs=d.getUTCHours()+d.getUTCMinutes()/60+d.getUTCSeconds()/3600;const lon=(12-hrs)*15*D2R;return [Math.cos(dec)*Math.cos(lon),Math.cos(dec)*Math.sin(lon),Math.sin(dec)]}
function kepler(M,e){let E=e<.8?M:Math.PI;for(let k=0;k<8;k++){E-=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E))}return E}
function propagate(el,ms){
  const dt=(ms-el.epoch)/1000,a=el.a,e=el.e,i=el.i,n=Math.sqrt(MU/(a*a*a)),p=a*(1-e*e),fac=1.5*J2*Math.pow(RE/p,2)*n;
  const raan=el.raan-fac*Math.cos(i)*dt,argp=el.argp+.5*fac*(5*Math.cos(i)*Math.cos(i)-1)*dt;
  const M=((el.M0+n*dt)%(2*Math.PI)+2*Math.PI)%(2*Math.PI),E=kepler(M,e);
  const nu=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2)),r=a*(1-e*Math.cos(E));
  const u=argp+nu,cO=Math.cos(raan),sO=Math.sin(raan),ci=Math.cos(i),si=Math.sin(i),cu=Math.cos(u),su=Math.sin(u);
  const x=r*(cO*cu-sO*su*ci),y=r*(sO*cu+cO*su*ci),z=r*(su*si);
  const g=gmst(ms),cg=Math.cos(g),sg=Math.sin(g),xe=x*cg+y*sg,ye=-x*sg+y*cg;
  return {lat:Math.atan2(z,Math.hypot(xe,ye)),lon:Math.atan2(ye,xe),alt:r-RE,v:Math.sqrt(MU*(2/r-1/a))};
}
const periodMin=a=>2*Math.PI*Math.sqrt(a*a*a/MU)/60;

/* curated catalog — orbit heights/tilts are published values (approximate) */
const CAT=[
 {id:25544,name:'ISS',full:'International Space Station',op:'NASA · Roscosmos · ESA · JAXA · CSA',cc:'INT',alt:420,inc:51.64,what:'The largest crewed laboratory in space. Astronauts live and work aboard it.',col:'#73f9d1'},
 {id:48274,name:'Tiangong',full:'Tiangong space station (Tianhe)',op:'CMSA · China',cc:'CN',alt:385,inc:41.47,what:"China's crewed space station."},
 {id:20580,name:'Hubble',full:'Hubble Space Telescope',op:'NASA · ESA',cc:'US',alt:515,inc:28.47,what:'Space telescope, in orbit since 1990.'},
 {id:44804,name:'Cartosat-3',full:'Cartosat-3',op:'ISRO · India',cc:'IN',alt:509,inc:97.5,what:'High-resolution Earth-imaging satellite from India.'},
 {id:49260,name:'Landsat 9',full:'Landsat 9',op:'NASA · USGS',cc:'US',alt:705,inc:98.2,what:'Maps land, forests, crops and cities in detail.'},
 {id:40697,name:'Sentinel-2A',full:'Sentinel-2A',op:'ESA · Copernicus',cc:'EU',alt:786,inc:98.57,what:'Colour images of the land for farming and disasters.'},
 {id:43013,name:'NOAA-20',full:'NOAA-20 (JPSS-1)',op:'NOAA · NASA',cc:'US',alt:824,inc:98.7,what:'Weather satellite that circles over the poles.'},
 {id:27424,name:'Aqua',full:'Aqua',op:'NASA',cc:'US',alt:705,inc:98.2,what:"Studies Earth's water cycle: rain, clouds, oceans."},
 {id:44713,name:'Starlink-1007',full:'Starlink-1007',op:'SpaceX',cc:'US',alt:550,inc:53,what:'One of thousands of internet satellites in low orbit.'},
 {id:43873,name:'GPS III-1',full:'GPS III SV01 "Vespucci"',op:'US Space Force',cc:'US',alt:20200,inc:55,what:'Navigation satellite. Your phone uses signals like this.'},
 {id:37846,name:'Galileo 101',full:'Galileo GSAT0101',op:'ESA · EU',cc:'EU',alt:23222,inc:56,what:"Europe's navigation satellite system."},
 {id:43286,name:'IRNSS-1I',full:'IRNSS-1I (NavIC)',op:'ISRO · India',cc:'IN',alt:35786,inc:29,what:"India's own navigation system, NavIC.",igso:55},
 {id:41752,name:'INSAT-3DR',full:'INSAT-3DR',op:'ISRO · India',cc:'IN',alt:35786,inc:.1,what:'Weather satellite parked over the Indian Ocean.',geo:74},
];
const COLORS={LEO:'#86dbff',SSO:'#73f9d1',MEO:'#c4b5ff',GEO:'#ff9a9a'};
function classify(alt,inc){if(alt>30000)return 'GEO';if(alt>2000)return 'MEO';if(inc>95&&inc<101)return 'SSO';return 'LEO'}
function seeded(id){let x=Math.sin(id*12.9898)*43758.5453;return x-Math.floor(x)}
function fallbackEl(s,now){
  const a=RE+s.alt,i=s.inc*D2R,el={a,e:.0005,i,raan:seeded(s.id)*2*Math.PI,argp:0,M0:seeded(s.id+7)*2*Math.PI,epoch:now};
  if(s.geo!==undefined){el.raan=0;el.M0=s.geo*D2R+gmst(now)}
  if(s.igso!==undefined){el.raan=s.igso*D2R+gmst(now);el.M0=0}
  return el;
}
function elFromOMM(o){
  const n=o.MEAN_MOTION*2*Math.PI/86400,a=Math.cbrt(MU/(n*n));
  return {a,e:+o.ECCENTRICITY,i:o.INCLINATION*D2R,raan:o.RA_OF_ASC_NODE*D2R,argp:o.ARG_OF_PERICENTER*D2R,M0:o.MEAN_ANOMALY*D2R,epoch:Date.parse(String(o.EPOCH).replace(/Z?$/,'Z'))};
}
const QS=[
 ['About how high does the International Space Station fly?',['40 km','400 km','4,000 km','40,000 km'],1,'The ISS orbits at roughly 400–420 km.'],
 ['How long does the ISS take to go once around Earth?',['About 45 minutes','About 90 minutes','About 6 hours','About 24 hours'],1,'About 92 minutes, so roughly 15–16 orbits a day.'],
 ['At what height do geostationary satellites orbit?',['2,000 km','20,200 km','35,786 km','384,400 km'],2,'At 35,786 km one lap takes a day, matching Earth\'s spin.'],
 ['What was the first artificial satellite?',['Explorer 1','Sputnik 1','Aryabhata','Vanguard 1'],1,'The Soviet Union launched Sputnik 1 in 1957.'],
 ["What was India's first satellite?",['Aryabhata','Rohini','Bhaskara','INSAT-1A'],0,'Aryabhata was launched in 1975.'],
 ['Where did Chandrayaan-3 land in August 2023?',['On Mars','Near the Moon\'s south pole','On the far side of the Sun','On the Moon\'s north pole'],1,'India became the first country to land near the lunar south pole.'],
 ['At what height do most people say space begins (the Kármán line)?',['10 km','50 km','100 km','400 km'],2,'The Kármán line is at 100 km.'],
 ['About how fast does the ISS travel?',['0.8 km/s','7.7 km/s','30 km/s','300 km/s'],1,'About 7.66 km/s, roughly 27,600 km/h.'],
 ['About how high do GPS satellites orbit?',['550 km','2,000 km','20,200 km','35,786 km'],2,'GPS satellites orbit at about 20,200 km.'],
 ['What is India\'s own navigation satellite system called?',['GLONASS','Galileo','BeiDou','NavIC'],3,'NavIC (IRNSS) is run by ISRO.'],
 ['What is the escape velocity from Earth\'s surface?',['About 3 km/s','About 7.9 km/s','About 11.2 km/s','About 30 km/s'],2,'About 11.2 km/s to escape Earth\'s gravity completely.'],
 ['In which year was the Hubble Space Telescope launched?',['1977','1990','2001','2021'],1,'Hubble was launched in 1990.'],
 ['What does PSLV stand for?',['Polar Satellite Launch Vehicle','Primary Space Lift Vehicle','Power Station Launch Vehicle','Polar Space Landing Vehicle'],0,"ISRO's workhorse rocket."],
 ['Who was the first human in space?',['Neil Armstrong','Yuri Gagarin','Rakesh Sharma','Alan Shepard'],1,'Yuri Gagarin, in April 1961.'],
 ['Who was the first Indian citizen in space?',['Kalpana Chawla','Rakesh Sharma','Sunita Williams','Ravish Malhotra'],1,'Rakesh Sharma flew in 1984.'],
 ['Why do rockets usually launch towards the east?',['To avoid clouds','To use Earth\'s spin for extra speed','Because of the Moon','It is the law'],1,'Earth spins eastward, giving a free speed boost.'],
 ['Higher orbits are…',['Faster','Slower','The same speed','Always geostationary'],1,'The higher the orbit, the slower the speed and the longer the lap.'],
 ['What slowly pulls low satellites down?',['The Moon','Solar wind only','Atmospheric drag','Magnetism'],2,'Even thin air at 400 km slows satellites, so the ISS needs reboosts.'],
 ['A sun-synchronous orbit has an inclination of about…',['0°','28°','55°','98°'],3,'About 98°, so it passes each place at the same local time.'],
 ['What does Aditya-L1 study?',['Mars','The Sun','Jupiter','Asteroids'],1,"India's solar observatory, launched in 2023, watching the Sun from the L1 point."],
 ['How far away is the Moon on average?',['38,440 km','384,400 km','3.8 million km','150 million km'],1,'About 384,400 km.'],
 ['What is Gaganyaan?',['A Mars rover','India\'s human spaceflight programme','A weather satellite','A space telescope'],1,'Gaganyaan aims to fly Indian astronauts to orbit.'],
 ['Why do geostationary satellites seem to stand still in the sky?',['They are not moving','They orbit once per day, matching Earth\'s spin','They are tied to Earth','They move too slowly to see'],1,'They move fast, but at exactly Earth\'s rotation rate.'],
 ['Mangalyaan (Mars Orbiter Mission) was launched in…',['2008','2013','2019','2023'],1,'November 2013. It reached Mars orbit in 2014 on its first attempt.'],
 ['Kepler\'s third law links a planet\'s orbital period to…',['Its colour','Its mass','The size of its orbit','Its moons'],2,'Period squared grows with the orbit size cubed.'],
 ['Polar orbits have an inclination of about…',['0°','45°','90°','180°'],2,'Around 90°, so the satellite passes over both poles.'],
 ['What is a "constellation" of satellites?',['Satellites shaped like stars','Many satellites working together','A satellite\'s name','A star map'],1,'For example GPS, NavIC or Starlink.'],
 ['Which Indian astronaut flew to the ISS on the Axiom-4 mission in 2025?',['Rakesh Sharma','Shubhanshu Shukla','Ravish Malhotra','Kalpana Chawla'],1,'Group Captain Shubhanshu Shukla flew in June 2025.'],
];
const LEVELS=[[0,'Cadet'],[100,'Pilot'],[250,'Navigator'],[500,'Commander'],[900,'Mission Director'],[1500,'ORVANTA Legend']];
const BADGES=[['first','First launch','Finish a mission'],['perfect','Perfect orbit','10 out of 10'],['streak','Hot streak','5 right in a row'],['speed','Lightspeed','Answer in under 3 s'],['india','Desi explorer','All India questions right in a run'],['legend','ORVANTA Legend','Reach 1,500 XP']];
const INDIA_Q=[4,5,9,12,14,19,21,23,27];
