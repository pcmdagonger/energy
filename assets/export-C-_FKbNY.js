import{s as I,z as G,a as j,r as H,g as O,b as m,d as b,c as x,h as F,e as P}from"./index-CXCIVHh0.js";import"./react-D4onbRYb.js";import"./three-CmXW13Zw.js";import"./charts-9RKUi3hf.js";const q=`# encoding: UTF-8
require 'sketchup.rb'
model = Sketchup.active_model
model.start_operation('Create Radiative Cooling Building', true)
begin
  layers = %w[RC_Structure RC_Coated_Roof RC_Coated_Walls RC_Windows RC_Dimensions].map { |n| model.layers.add(n) }
  materials = [[108,134,153],[230,251,255],[220,248,255],[80,161,202]].each_with_index.map do |rgb,i|
    material = model.materials.add(layers[i].name)
    material.color = Sketchup::Color.new(*rgb)
    material.alpha = 0.46 if i == 3
    material
  end
  root = model.active_entities.add_group
  root.name = 'Radiative Cooling'
  entities = root.entities
  draw = lambda do |points, k|
    face = entities.add_face(points)
    raise 'Surface construction failed' unless face
    face.layer = layers[k]
    face.material = face.back_material = materials[k]
  end
`,Z=`  model.commit_operation
  model.active_view.zoom_extents
rescue StandardError => e
  model.abort_operation
  raise e
end
`,B=`newmtl Coat
Kd 0.86 0.97 1.0
newmtl Wall
Kd 0.38 0.53 0.61
newmtl Glass
Kd 0.05 0.42 0.62
d 0.68
`,{min:M,max:N,sin:k,cos:E,PI:w}=Math,T=o=>o.iso==="CHN"?8:N(-12,M(12,m(o.lon/15)));function D(o){const{length:n,width:i,height:a}=o,r=-o.azimuth_deg*H;function t(e,p,S){return[m(e*E(r)-p*k(r),7),m(p*E(r)+e*k(r),7),m(S,7)]}const h=[];function s(e,p,...S){h.push({name:e,kind:p,p:S})}s("Base","Floor",t(0,0,0),t(0,i,0),t(n,i,0),t(n,0,0));for(let e=0;e<o.floors;e++){const p=a*e/o.floors,S=a*(e+1)/o.floors;[[0,0,n,0],[n,0,0,i],[n,i,-n,0],[0,i,0,-i]].forEach(([y,l,c,d],g)=>{const A="Wall"+e+"_"+g;function _(f,W,C,R){return[[f,R],[f,C],[W,C],[W,R]].map(([v,L])=>t(y+c*v,l+d*v,L))}if(s(A,"Wall",..._(0,1,p,S)),o.wwr){const f=N(1,m(Math.hypot(c,d)/8)),W=(S-p)*(1-o.wwr/.87)/2;for(let C=0;C<f;C++)s(A+"W"+C,"Window",..._((C+.065)/f,(C+.935)/f,p+W,S-W))}})}const u=a+O(o).rise;return u>a?(s("GableE","Wall",t(n,i/2,u),t(n,0,a),t(n,i,a)),s("GableW","Wall",t(0,i/2,u),t(0,i,a),t(0,0,a)),s("RoofS","Roof",t(0,i/2,u),t(0,0,a),t(n,0,a),t(n,i/2,u)),s("RoofN","Roof",t(n,i/2,u),t(n,i,a),t(0,i,a),t(0,i/2,u))):s("RoofFlat","Roof",t(0,i,a),t(0,0,a),t(n,0,a),t(n,i,a)),{faces:h,pt:t}}function V(o){const{faces:n,pt:i}=D(o),a=s=>"["+s.map(u=>"("+u+").m").join(", ")+"]",r={Floor:0,Roof:1,Wall:o.coated_target==="roof"?0:2,Window:3},t=n.map(s=>"  draw.call(["+s.p.map(a).join(", ")+"], "+r[s.kind]+")"),h=[[i(o.length,0,0),i(0,-4,0)],[i(0,o.width,0),i(-4,0,0)],[i(0,0,o.height),i(-3,-3,0)]];for(const[s,u]of h)t.push("  entities.add_dimension_linear([0,0,0], "+a(s)+", "+a(u)+").layer = layers[4]");return q+t.join(`
`)+`
`+Z}function U(o){const n=["# CryoSky | metres | Z up","mtllib building.mtl"];let i=1;for(const{name:a,kind:r,p:t}of D(o).faces){const h=r==="Window",s=h?"Glass":r==="Roof"||r==="Wall"&&o.coated_target==="roof_walls"?"Coat":"Wall";n.push("g "+a,"usemtl "+s);for(let[u,e,p]of t)h&&(u+=.002*(t[2][1]-t[1][1]),e-=.002*(t[2][0]-t[1][0])),n.push("v "+[u,e,p].join(" "));n.push("f "+t.map(()=>i++).join(" "))}return n.join(`
`)+`
`}function Y(o,n,i,a,r){const t=O(o),h=o.length*o.width*o.floors,s=m(1-i.reflectance,6),u=[];function e(...l){u.push(l.join(", ")+";")}e("Version","26.1"),e("SimulationControl","No","No","No","No","Yes"),e("Building","CryoSky",0,"Suburbs",.04,.4,"FullExterior",30,6),e("Timestep",4),e("Site:Location",n.id,(r==null?void 0:r.lat)??n.lat,(r==null?void 0:r.lon)??n.lon,(r==null?void 0:r.tz)??T(n),(r==null?void 0:r.elev)??n.elev),e("RunPeriod","Year",1,1,"",12,31,"","Sunday","No","No","No","No","No"),e("GlobalGeometryRules","UpperLeftCorner","CounterClockWise","World"),e("Zone","Hall",0,0,0,0,1,1,o.height,t.volume,h),e("Material","Finish","Smooth",.001,.25,1250,1e3,i.emissivity,s,s),e("Material","Steel","Smooth",.001,45,7800,475,.83,.65,.65),e("Material","Slab","MediumRough",.15,1.7,2300,900,.9,.7,.7),e("Construction","BaseAssembly","Slab");for(const l of["Roof","Wall"]){const c=l==="Roof"?o.insulation_mm:o.wall_insulation_mm,d=[l==="Roof"||o.coated_target==="roof_walls"?"Finish":"Steel"];o.archetype==="office"&&d.push("Slab"),c>0&&(e("Material",l+"Insulation","MediumSmooth",c/1e3,t.k,35,1030,.9,.7,.7),d.push(l+"Insulation")),e("Material:NoMass",l+"Liner","MediumSmooth",l==="Roof"?.05:.1,.9,.6,.6),e("Construction",l+"Assembly",...d,l+"Liner")}o.wwr&&(e("WindowMaterial:SimpleGlazingSystem","Glass",2.7,.55,.65),e("Construction","Glazing","Glass"));for(const{kind:l,name:c,p:d}of a){const g=l==="Floor";l==="Window"?e("FenestrationSurface:Detailed",c,l,"Glazing",c.slice(0,c.lastIndexOf("W")),"","","",1,4,...d.flat()):e("BuildingSurface:Detailed",c,l,(g?"Base":l)+"Assembly","Hall","",g?"Adiabatic":"Outdoors","",g?"NoSun":"SunExposed",g?"NoWind":"WindExposed","autocalculate",d.length,...d.flat())}e("ScheduleTypeLimits","Any"),e("ScheduleTypeLimits","Control",0,4,"Discrete");for(const[l,c]of Object.entries({On:1,Cool:o.cooling_setpoint_c,Heat:F(o),Activity:120,Dual:4}))e("Schedule:Constant",l,l==="Dual"?"Control":"Any",c);const p=Math.floor((24-o.hours)/2),S=[];for(const[l,c]of[[p,0],[p+o.hours,1],[24,0]]){const d="Until: "+String(l).padStart(2,"0")+":00";l&&S.at(-2)!==d&&S.push(d,c)}e("Schedule:Compact","Work","Any","Through: 12/31","For: AllDays",...S);const y=o.internal_w_m2*h;y&&(e("People","Staff","Hall","Work","People",y*.2/120,"","",.3,.8,"Activity"),e("Lights","Interior","Hall","Work","LightingLevel",y*.3,"","",0,.4,.2,1),e("ElectricEquipment","Process","Hall","Work","EquipmentLevel",y*.5,"","",0,.3,0)),e("ZoneInfiltration:DesignFlowRate","Leakage","Hall","On","AirChanges/Hour","","","",.35,1,0,0,0),e("ThermostatSetpoint:DualSetpoint","Setpoints","Heat","Cool"),e("ZoneControl:Thermostat","Controller","Hall","Dual","ThermostatSetpoint:DualSetpoint","Setpoints"),e("ZoneHVAC:EquipmentConnections","Hall","Equipment","Supply","","AirNode","Return"),e("ZoneHVAC:EquipmentList","Equipment","SequentialLoad","ZoneHVAC:IdealLoadsAirSystem","Ideal",1,1),e("ZoneHVAC:IdealLoadsAirSystem","Ideal","Work","Supply","","",50,M(12,o.cooling_setpoint_c-10),.015,.001,"NoLimit","","","NoLimit","","","","","None","","None");for(const l of["Hourly","Monthly"]){for(const c of["Cooling","Heating"])e("Output:Variable","*","Zone Ideal Loads Supply Air Total "+c+" Energy",l);for(const c of a)c.kind==="Roof"&&e("Output:Variable",c.name,"Surface Outside Face Temperature",l)}return e("Output:SQLite","Simple"),u.join(`
`)+`
`}function K(o){const n=o.weather||"WorldClim",i=T(o),a=o.lat*H,r=[["LOCATION",o.id,"-",o.iso,n,999999,o.lat,o.lon,i,o.elev].join(","),"DESIGN CONDITIONS,0","TYPICAL/EXTREME PERIODS,0","GROUND TEMPERATURES,0","HOLIDAYS/DAYLIGHT SAVINGS,No,0,0,0","COMMENTS 1,Monthly normals "+n+" - synthetic hourly profile","COMMENTS 2,Monthly irradiance normalized to GHI","DATA PERIODS,1,1,Data,Sunday,1/1,12/31"],t=m(101325*(1-225577e-10*o.elev)**5.25588),h=u=>.61078*Math.exp(17.27*u/(u+237.3));let s=0;return b.forEach((u,e)=>{const p=[];let S=0;for(let y=1;y<=u;y++,s++){const l=2*w*(s-80)/365,c=.4093*k(l),d=1361*(1+.033*E(2*w*s/365));for(let g=1;g<=24;g++){const A=g-.5+(o.lon-i*15)/15+(9.87*k(2*l)-7.53*E(l)-1.5*k(l))/60,_=N(0,k(a)*k(c)+E(a)*E(c)*E((A-12)*w/12)),f=_**1.15*d;S+=f,p.push({date:y,h:g,e0:d,elev:_,solar:A,weight:f})}}for(const{date:y,h:l,e0:c,elev:d,solar:g,weight:A}of p){const _=A*o.srad[e]*u/3.6/N(S,1),f=M(1,_/N(d*c,1)),W=f<.22?1-.09*f:f>.8?.165:.9511-.1604*f+4.388*f**2-16.638*f**3+12.336*f**4,C=M(c,_*(1-W)/N(.01,d)),R=(o.tmin[e]+o.tmax[e])/2+.5*(o.tmax[e]-o.tmin[e])*E((g-14)*w/12),v=M(R,x(o.vapr[e])),L=M(100,N(1,h(v)/h(R)*100)),z=5670374419e-17*(273.15+R)**4-P(R,v);r.push([2023,e+1,y,l,60,"?9".repeat(22),m(R,2),m(v,2),m(L),t,m(d*c),m(c),m(z),m(_,2),m(C,2),m(_-C*d,2),999999,999999,999999,9999,0,o.wind[e],99,99,9999,99999,9,999999999,999,.999,999,99,.2,999,99].join(","))}}),r.join(`
`)+`
`}function Q(o,n,i,a){const r=D(o).faces;return{models:j(o,i).map(t=>Y(o,n,t,r,a)),epw:(a==null?void 0:a.raw)??K(n)}}function eo(o,n,i,a,r){if(o==="idf"){const{models:t,epw:h}=Q(n,i,a,r),s={"site.epw":I(h),"README.txt":I("Site "+i.en+" ("+i.id+") · "+(r?"imported EPW":"synthetic hourly weather")+" · cooling COP "+n.cop+" · heating COP "+n.heating_cop+`
energyplus -w site.epw -d results building_radiative_cooling.idf
`)};return["radiative_cooling","conventional_white","color_steel"].forEach((u,e)=>s["building_"+u+".idf"]=I(t[e])),{name:"CryoSky-"+i.id.replaceAll("?","_")+".zip",blob:new Blob([new Uint8Array(G(s))],{type:"application/zip"})}}return{name:"building."+(o==="sketchup-rb"?"rb":o),blob:new Blob([o==="sketchup-rb"?V(n):o==="obj"?U(n):B],{type:"application/octet-stream"})}}export{eo as exportModel,Q as inputs,D as surfaces};
