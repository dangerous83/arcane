'use strict';
const fs=require('node:fs');const path=require('node:path');const root=path.resolve(__dirname,'..');
const seo=require('./seo.cjs');
const details=require('./project-details.cjs');
const projectPresentation=require('../content/project-presentation.json');
const generatePages=function generatePages(knowledge,copy,template){
const base="https://www.arcane.ae";
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const additionalProjects=[
 {id:"palm-jebel-ali",name:"Palm Jebel Ali",location:"Dubai",group:"landmark",scope:"Specialist interior works associated with the ongoing project.",client:"Contact Arcane for project details",contractor:"Contact Arcane for project details",status:"Ongoing",content:{sections:[["Specialist delivery for Palm Jebel Ali",["Palm Jebel Ali is included in Arcane's ongoing portfolio. This page presents the supplied project visual and provides a direct route for enquiries about the specialist package."]],["Coordinated interior execution",["Arcane coordinates specialist interior work with the wider architectural programme, resolving interfaces, finishes and installation requirements with the project team."]],["Discuss this project reference",["Contact Arcane for the confirmed package, programme and project-specific information."]]],services:["ceilings"]}},
 {id:"address-zabeel",name:"Address Zabeel",location:"Dubai",group:"landmark",scope:"Specialist interior works associated with the ongoing project.",client:"Contact Arcane for project details",contractor:"Contact Arcane for project details",status:"Ongoing",content:{sections:[["Specialist delivery for Address Zabeel",["Address Zabeel is included in Arcane's ongoing portfolio. This page presents the supplied project visual and provides a direct route for enquiries about the specialist package."]],["Carefully coordinated finishes",["Specialist ceiling, wall and finish packages depend on clear setting out, coordinated interfaces and close inspection throughout installation."]],["Discuss this project reference",["Contact Arcane for the confirmed package, programme and project-specific information."]]],services:["ceilings"]}},
 {id:"serena-district",name:"Serena District",location:"Dubai",group:"landmark",scope:"Specialist interior works associated with the ongoing project.",client:"Contact Arcane for project details",contractor:"Contact Arcane for project details",status:"Ongoing",content:{sections:[["Specialist delivery for Serena District",["Serena District is included in Arcane's ongoing portfolio. This page presents the supplied project visual and provides a direct route for enquiries about the specialist package."]],["From coordinated layout to finish",["Arcane's delivery approach connects technical coordination, experienced installation and detailed inspection across the identified interior scope."]],["Discuss this project reference",["Contact Arcane for the confirmed package, programme and project-specific information."]]],services:["ceilings"]}}
];
const withdrawnProjects=new Set(['tilal-al-ghaf-alaya','sky-blade']);
knowledge.projects=knowledge.projects.filter(p=>!withdrawnProjects.has(p.id));
for(const id of withdrawnProjects)delete copy.projects[id];
for(const project of additionalProjects){
 if(!knowledge.projects.some(item=>item.id===project.id))knowledge.projects.push(project);
 if(!copy.projects[project.id])copy.projects[project.id]=project.content;
}
knowledge.company.content=copy.company;knowledge.approachContent=copy.approach;
knowledge.company.workforce=details.data.workforce;
knowledge.contact.address="Building No. 1, Sheikh Zayed Road, Dubai, UAE";
for(const project of knowledge.projects)if(details.data.projects[project.id])project.summary=details.data.projects[project.id];
knowledge.careers={url:"/careers/",email:"info@arcane.ae",application:"Email your CV to info@arcane.ae for current or future opportunities. Include your preferred role or discipline, years of experience and current location.",areas:["Site and craft teams","Engineering and technical","Project and commercial","Office and support"]};
knowledge.profile.access="Use the pulsing circular download button beside Discuss your project in the navigation. Enter an email to download; the email stays in the browser and is not stored.";
for(const p of knowledge.projects)p.content=copy.projects[p.id];
for(const s of knowledge.services)s.content=copy.services[s.id];
const projects=knowledge.projects,services=knowledge.services;
const requestedProjectIds=Object.keys(projectPresentation);
for(const project of projects){
 const presentation=projectPresentation[project.id];
 if(!presentation)continue;
 project.name=presentation.name;
 project.location=presentation.location;
 project.image=presentation.image.slice(1);
 project.heroAlt=presentation.alt;
 project.heroCredit=presentation.credit;
 project.status='Completed Arcane specialist works';
 project.scope=project.scope.replace('the ongoing project','the project');
}
const completedProjects=[
 ...requestedProjectIds.map(id=>projects.find(project=>project.id===id)),
 ...projects.filter(project=>!requestedProjectIds.includes(project.id)&&!['serena-district','dubai-exhibition'].includes(project.id))
];
const projectUrl=p=>p.unpictured?"/"+p.id+".html":"/projects/"+p.id+"/",serviceUrl=s=>"/expertise/"+s.id+"/";
const groupLabel=g=>g==="landmark"?"Landmark project":g==="residential"?"Residential portfolio":"Workplace interiors";
const icons={ongoing:'<path d="M12 3v5l4-2M5 12a7 7 0 1 0 2-5"/><path d="M12 12h5M12 12V8"/>',completed:'<path d="m4 13 4 4L20 5"/><path d="M5 21h14"/>'};
const ongoingMenu=[
 {label:"Serena District",id:"serena-district"},
 {label:"DEC / Expo Exhibition",id:"dubai-exhibition"}
];
const ongoingIds=new Set(ongoingMenu.map(p=>p.id).filter(Boolean));
const menuProject=item=>{
 const p=item.id?projects.find(p=>p.id===item.id):null;
 const label=item.label||(p&&p.name)||"",location=item.location||(p&&p.location)||"UAE";
 if(p)return `<a class="menu-project" data-project="${p.id}" href="${projectUrl(p)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons.ongoing}</svg><span>${esc(label)}<small>${esc(location)}</small></span></a>`;
 return `<span class="menu-project menu-project--listed" aria-label="${esc(label)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons.ongoing}</svg><span>${esc(label)}<small>${esc(location)} · Ongoing</small></span></span>`;
};
let shell=template;
shell=shell.replace('<div id="menu-ongoing"></div>',`<div id="menu-ongoing">${ongoingMenu.map(menuProject).join("")}</div>`);
shell=shell.replace('<div id="menu-completed"></div>',`<div id="menu-completed" class="completed-projects">${completedProjects.map(p=>`<a class="menu-project" data-project="${p.id}" href="${projectUrl(p)}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons.completed}</svg><span>${esc(p.name)}<small>${esc(p.location)}</small></span></a>`).join("")}</div>`);
shell=shell.replace('<div id="project-grid" class="project-grid"></div>',`<div id="project-grid" class="project-grid">${projects.map(p=>`<a class="project-tile" data-group="${p.group}" data-project="${p.id}" href="${projectUrl(p)}"><small>${groupLabel(p.group)}</small><h3>${esc(p.name)}</h3><p>${esc(p.location)}</p><span aria-hidden="true">↗</span></a>`).join("")}</div>`);
const homeProjectGroups=[
 {title:"Ongoing projects",image:"serena-district",items:ongoingMenu},
 {title:"Landmark projects",image:"dubai-harbour",items:requestedProjectIds.map(id=>({label:projectPresentation[id].name,id}))},
 {title:"Some of the Completed Projects",image:"wynn-al-marjan",items:completedProjects.map(p=>({label:p.name,id:p.id}))}
];
shell=shell.replace('<div id="home-project-categories" class="home-project-categories"></div>',`<div id="home-project-categories" class="home-project-categories">${homeProjectGroups.map(group=>`<div class="home-project-category"><img src="${projectHeroImage(projects.find(project=>project.id===group.image))}" alt="Project visual for ${esc(group.title)}" width="1672" height="941" loading="lazy"><details class="home-project-list"><summary>${esc(group.title)}</summary><div class="home-project-links">${group.items.map(item=>`<a href="${projectUrl(projects.find(p=>p.id===item.id))}">${esc(item.label)}<span aria-hidden="true">↗</span></a>`).join("")}</div></details></div>`).join("")}</div>`);
const allMain=shell.match(/<main id="main">([\s\S]*?)<\/main>/)[1];
let companyMain=allMain.slice(0,allMain.indexOf('<section id="approach-page"'));
let approachMain=allMain.slice(allMain.indexOf('<section id="approach-page"'),allMain.indexOf('<section id="project-page"'));
let homeMain=allMain.slice(allMain.indexOf('<section id="home"'));
homeMain='<h1 class="sr-only">Arcane Interior Decorations — Sculptural GRG, ceilings and partitions in Dubai and the UAE</h1>'+homeMain;
const paragraphs=ps=>ps.map(p=>"<p>"+esc(p)+"</p>").join("");
const blocks=rows=>rows.map(([heading,ps])=>`<section class="content-block"><h2>${esc(heading)}</h2>${paragraphs(ps)}</section>`).join("");
const faq=(rows,title)=>`<section class="section faq-section" aria-label="${esc(title)}"><div class="reading-heading"><p class="eyebrow">USEFUL INFORMATION</p><h2>${esc(title)}</h2></div><div class="faq-list">${rows.map(([q,a])=>`<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div></section>`;
const cta=()=>`<section class="section page-cta"><div><p class="eyebrow">YOUR NEXT SPECIALIST PACKAGE</p><h2>A clear brief.<br><em>A considered start.</em></h2><p>Share your project location, the space you have in mind and the specialist work required.</p></div><div class="cta-actions"><a class="button" href="/#enquiry">Discuss your project ↗</a><a class="text-link" href="mailto:info@arcane.ae">Email the Arcane team</a><a class="text-link" href="tel:+97145707248">+971 4 570 7248</a></div></section>`;
const related=(title,links)=>`<section class="section related-links"><p class="eyebrow">EXPLORE ARCANE</p><h2>${esc(title)}</h2><div class="related-grid">${links.map(l=>`<a href="${l.url}"><span class="eyebrow">${esc(l.label)}</span><h3>${esc(l.name)}</h3><p>${esc(l.description)}</p><span class="related-arrow" aria-hidden="true">↗</span></a>`).join("")}</div></section>`;
const serviceLinks=ids=>ids.map(id=>services.find(s=>s.id===id)).map(s=>({url:serviceUrl(s),label:"SPECIALIST EXPERTISE",name:s.name,description:s.scope}));
const projectLinks=ids=>ids.map(id=>projects.find(p=>p.id===id)).map(p=>({url:projectUrl(p),label:p.location,name:p.name,description:p.scope}));
const companyOfficeItems=[
 ["Arcane office frontage","The curved glazed frontage introduces Arcane's workplace with a clear view into the meeting room and reception."],
 ["Reception and welcome","A bright reception setting shaped by warm timber, clean lines and carefully coordinated lighting."],
 ["Open workplace","Colleagues work in glass-partitioned spaces with shared daylight and clear visual connections.","company-office-03-team.webp"],
 ["Executive office","A calm private office with broad city views, restrained finishes and considered furniture placement."],
 ["Material continuity","Reception, glazed meeting rooms and warm walnut finishes connect the team's working spaces.","company-office-05-team.webp"]
];
const partitionSiteItems=[
 [7,"lead","Full-height partition framework","Steel studs define the interior layout around the concrete structure.",1448,1086],
 [4,"wideb","Stud alignment and junctions","A closer look at tall stud walls and their structural interfaces.",1672,941],
 [8,"studs","Connected interior spaces","Openings, columns and stud walls establish the relationship between spaces.",1448,1086],
 [9,"corner","Resolving the corners","Intersecting partition runs show the alignment of tracks and vertical studs.",1448,1086],
];
const partitionApprovedStyles=".partition-site-gallery .partition-bento-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-areas:none;grid-auto-rows:auto;gap:18px}.partition-site-gallery .partition-bento-card{margin:0;aspect-ratio:4/3}.partition-site-gallery .partition-bento-card>a{height:100%}.partition-site-gallery .partition-bento-card img{height:100%;object-fit:cover}@media(max-width:760px){.partition-site-gallery .partition-bento-grid{grid-template-columns:1fr}}";
const partitionSiteGallery=`<section class="section partition-site-gallery" aria-labelledby="partition-site-title"><div class="gallery-heading"><p class="eyebrow">PARTITIONS / SITE DETAILS</p><h2 id="partition-site-title">Defining spaces.<br><em>Detail by detail.</em></h2><p>Explore our partition works through ${partitionSiteItems.length} views of steel framing, wall junctions, service coordination and installation on site.</p></div><div class="partition-bento-grid">${partitionSiteItems.map(([file,area,title,description,width,height],i)=>`<figure class="partition-bento-card partition-bento-${area}${height>width?" partition-bento-portrait":""}"><a href="/assets/partitions/partition-site-${String(file).padStart(2,"0")}.webp" target="_blank" rel="noopener" aria-label="View full photo: ${esc(title)} (opens in a new tab)"><img src="/assets/partitions/partition-site-${String(file).padStart(2,"0")}.webp" alt="${esc(description)}" width="${width}" height="${height}" loading="lazy" decoding="async"><span class="partition-photo-open" aria-hidden="true">↗</span></a><figcaption><span class="partition-photo-number">${String(i+1).padStart(2,"0")}</span><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div></figcaption></figure>`).join("")}</div><p class="gallery-note">Site photography · Retouched for colour and visual clarity. Select any image to view the complete photograph.</p></section>`;
const partitionProgressItems=[[2,"Perimeter wall insulation","Insulated partition framing beside full-height glazing and the city skyline."],[4,"Partition setting out","Steel studs form a wall opening beside installed board lining."],[11,"Perimeter partition junction","Partition framing connects with blockwork beside the glazed building perimeter."],[18,"Large-space partition framework","Steel stud partitions divide a large interior space around structural columns."],[20,"Wall lining and ceiling joints","Board-lined walls and a jointed ceiling coordinated around high-level services.",1672,940],[21,"Board-lined circulation space","Finished board joints define a long interior wall beside structural columns and open doorways."],[22,"Completed board-lined room","Yellow board lining and finished joints form a bright room with coordinated openings."]];
const partitionProgressGallery=`<section class="section partition-progress-gallery" aria-labelledby="partition-progress-title"><div class="gallery-heading"><h2 id="partition-progress-title">Partitions in progress.</h2><p>${partitionProgressItems.length} additional views of framing, insulation, board lining and finishing.</p></div><div class="grg-site-grid">${partitionProgressItems.map(([file,title,description,width=1672,height=941],i)=>{const src=`/assets/partitions/partition-progress-${String(file).padStart(2,"0")}.webp`;return `<figure class="grg-site-card"><a href="${src}" target="_blank" rel="noopener" aria-label="View full photo: ${esc(title)} (opens in a new tab)"><img src="${src}" alt="${esc(description)}" width="${width}" height="${height}" loading="lazy" decoding="async"></a><figcaption><span class="grg-site-number">${String(partitionSiteItems.length+i+1).padStart(2,"0")}</span><div><h3>${esc(title)}</h3></div></figcaption></figure>`;}).join("")}</div></section>`;
const grgSuppliedStyles=".grg-supplied-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.grg-supplied-card{margin:0;min-width:0}.grg-supplied-card a{display:block;aspect-ratio:4/3;overflow:hidden;border-radius:4px}.grg-supplied-card img{display:block;width:100%;height:100%;object-fit:cover;object-position:center}.grg-supplied-card figcaption{padding-top:14px;color:var(--muted);font-size:13px;line-height:1.5}@media(max-width:760px){.grg-supplied-grid{grid-template-columns:1fr;gap:24px}}";
const grgSuppliedItems=[
 ["Decorative dome and moulded arches","Circular ceiling with a moulded perimeter above arched wall recesses",1103,824],
 ["Layered ceiling composition","Layered ceiling borders around a central lantern and an upper-level opening",1104,845],
 ["Classical ceiling and column details","Panelled ceiling with moulded borders above a column-lined corridor",1107,836]
];
const grgSuppliedGallery=`<section id="decorative-grg" class="section grg-site-gallery" aria-labelledby="grg-supplied-title"><div class="gallery-heading"><p class="eyebrow">SCULPTURAL GRG / DECORATIVE DETAILS</p><h2 id="grg-supplied-title">Decorative Sculptural GRG.</h2><p>Moulded ceilings, classical borders and architectural details.</p></div><div class="grg-supplied-grid">${grgSuppliedItems.map(([title,description,width,height],i)=>{const src=`/assets/grg/decorative-grg-${String(i+1).padStart(2,"0")}-20261128.webp`;return `<figure class="grg-supplied-card"><a href="${src}" target="_blank" rel="noopener" aria-label="View full image: ${esc(title)}"><img src="${src}" alt="${esc(description)}" width="${width}" height="${height}" loading="lazy" decoding="async"></a><figcaption>${esc(title)}</figcaption></figure>`;}).join("")}</div></section>`;
const grgSiteItems=[
 ["Soft-cornered ceiling form","A recessed ceiling with rounded corners and coordinated service openings.",1],
 ["Circular ceiling composition","Concentric ceiling forms brought into focus with warm concealed lighting.",2],
 ["Layered curved geometry","Long recessed forms and rounded transitions documented during installation.",3],

 ["Decorative moulded detail","Classical ceiling borders, fluted transitions and a circular centrepiece.",6],
 ["Illuminated sculptural recess","Soft geometry with concealed lighting around the recessed ceiling.",7],
 ["Moulding and centrepiece","A closer view of the fluted border, decorative centre and service openings.",8],
 ["Classical ceiling composition","A decorative centrepiece framed by moulded borders and fluted transitions.","/assets/ceilings/ceiling-detail-06.webp",1529,1028],
 ["Curved ceiling transition", "A sweeping ceiling edge set against the exposed support framework.", "/assets/ceilings/ceiling-site-05.webp", 1529, 1029],
 ["Circular feature elements", "Suspended circular ceiling forms arranged along an interior corridor.", "/assets/ceilings/ceiling-site-06.webp", 1529, 1029],
 ["Circular recessed ceiling", "A circular ceiling recess with coordinated openings during finishing works.", "/assets/ceilings/ceiling-detail-02.webp", 1535, 1025],
 ["Ceiling support grid", "Exposed metal framing within a stepped ceiling opening during installation.", "/assets/ceilings/ceiling-detail-03.webp", 1529, 1029],
 ["Sweeping curved surfaces", "Broad curved ceiling planes meet above the interior construction space.", "/assets/ceilings/ceiling-detail-04.webp", 1536, 1024],
 ["Fluted edge craftsmanship", "A close view of the fluted ceiling edge and its adjoining moulded profiles.", "/assets/ceilings/ceiling-detail-07.webp", 1536, 1024],
 ["Ceiling and service interface", "An open ceiling section showing ductwork, framing and surrounding plaster surfaces.", "/assets/ceilings/ceiling-detail-08.webp", 1529, 1029],
 ["Repeated circular details", "Circular ceiling features arranged along an elongated interior space.", "/assets/ceilings/ceiling-detail-10.webp", 1529, 1029],
 ["Layered square ceiling", "A square recessed composition with stepped borders and a moulded perimeter.", "/assets/ceilings/ceiling-detail-11.webp", 1536, 1024],
 ["Oval ceiling form", "An oval ceiling recess documented during on-site finishing and coordination.", "/assets/ceilings/ceiling-detail-12.webp", 1534, 1025],
 ["Circular Sculptural GRG forms", "Circular Sculptural GRG features coordinated with overhead framing during installation.", "/assets/partitions/partition-site-02.webp", 1086, 1448],
 ["Sculptural ceiling and services", "Sculptural ceiling framing coordinated with ductwork and service routes.", "/assets/partitions/partition-site-01.webp", 941, 1672]
];
const grgPhotoPath=file=>typeof file==="number"?`/assets/grg/grg-site-${String(file).padStart(2,"0")}.webp`:file;
const grgSiteGallery=`<section class="section grg-site-gallery" aria-labelledby="grg-site-title"><div class="gallery-heading"><p class="eyebrow">SCULPTURAL GRG / SITE DETAILS</p><h2 id="grg-site-title">Sculpted with care.<br><em>Defined by detail.</em></h2><p>Explore ${grgSiteItems.length} views of sculptural ceiling work, from curved recesses and moulded borders to concealed lighting and carefully coordinated junctions.</p></div><div class="grg-site-grid">${grgSiteItems.map(([title,description,file,width=1534,height=1025],i)=>`<figure class="grg-site-card"><img src="${grgPhotoPath(file)}" alt="${esc(description)}" width="${width}" height="${height}" style="aspect-ratio:${width}/${height}" loading="lazy" decoding="async"><figcaption><span class="grg-site-number">${String(i+1).padStart(2,"0")}</span><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div></figcaption></figure>`).join("")}</div><p class="gallery-note">Site detail gallery · Work shown across installation and finishing stages.</p></section>`;
const ceilingSiteItems=[["Suspended ceiling framework","Metal ceiling framing and service coordination along an interior corridor.",1535,1025,"ceiling-site-01.webp"],["Modular ceiling finish","A regular ceiling tile grid coordinated with lighting and air distribution.",1534,1025,"ceiling-site-02.webp"],["Corridor ceiling alignment","Ceiling panels and service points aligned through a narrow circulation space.",1535,1025,"ceiling-site-03.webp"],["Open-plan ceiling installation","A broad view of the modular ceiling, linear lighting and ventilation grilles.",1534,1025,"ceiling-site-04.webp"],["Linear lighting detail","A narrow ceiling recess with integrated lighting beside a wall junction.",1528,1029,"ceiling-site-07.webp"],["Moulded perimeter detail","A stepped ceiling border coordinated with ventilation and service openings.",1536,1024,"ceiling-site-09.webp"],["Perimeter lighting detail","A recessed edge and warm cove lighting define the ceiling perimeter.",1534,1025,"/assets/grg/grg-site-04.webp"],["Ceiling and wall junctions","A wider view of the ceiling edge, linear slot and wall interfaces.",1534,1025,"/assets/grg/grg-site-05.webp"],["Cove lighting and linear slots","A recessed ceiling plane framed by warm concealed lighting and linear air slots.",1529,1029,"ceiling-site-10.webp"],["Concealed perimeter lighting","Warm cove lighting traces a clean ceiling edge above the wall panels.",1534,1025,"ceiling-detail-01.webp"],["Rounded triangular recess","A soft-cornered triangular ceiling recess surrounded by coordinated downlight openings.",1534,1025,"ceiling-detail-09.webp"]];
const ceilingPhotoPath=file=>file.startsWith("/")?file:"/assets/ceilings/"+file;
const excludedCeilingExpertisePhotos=new Set(["01","02","03","04","07","09"].map(number=>`ceiling-site-${number}.webp`));
const ceilingExpertiseItems=[...ceilingSiteItems.filter(([, , , ,file])=>!excludedCeilingExpertisePhotos.has(file)),
 ["Layered ceiling and chandelier details","Layered ceiling with a decorative central panel and chandeliers.",571,764,"finished-ceiling-01-20261128.webp"],
 ["Ceiling edges and pendant lighting","Restaurant ceiling with recessed edges, pendant lights and chandelier detailing.",578,768,"finished-ceiling-02-20261128.webp"]
];
const ceilingSiteGallery=`<section class="section ceiling-site-gallery" aria-labelledby="ceiling-site-title"><div class="gallery-heading"><p class="eyebrow">CEILINGS / SITE DETAILS</p><h2 id="ceiling-site-title">Structure to finish.<br><em>Detail at every stage.</em></h2><p>A closer look at suspended framing, modular systems, curved forms and integrated lighting, with views from installation through to finishing.</p></div><div class="grg-site-grid">${ceilingExpertiseItems.map(([title,description,width,height,file],i)=>`<figure class="grg-site-card${file.startsWith("finished-ceiling-")?" ceiling-site-upload":""}${i===ceilingExpertiseItems.length-1&&ceilingExpertiseItems.length%2?" ceiling-site-context":""}"><img src="${ceilingPhotoPath(file)}" alt="${esc(description)}" width="${width}" height="${height}" loading="lazy" decoding="async"><figcaption><span class="grg-site-number">${String(i+1).padStart(2,"0")}</span><div><h3>${esc(title)}</h3><p>${esc(description)}</p></div></figcaption></figure>`).join("")}</div><p class="gallery-note">Site detail gallery · Ceiling works and project context across construction and finishing stages.</p></section>`;
const grgProcessGallery=`<section class="section expertise-gallery expertise-gallery--ceiling" aria-labelledby="grg-process-gallery-title"><div class="gallery-heading"><p class="eyebrow">SCULPTURAL GRG WORK IN PROGRESS</p><h2 id="grg-process-gallery-title">Sculptural forms.<br><em>Carefully executed.</em></h2><p>Four on-site views documenting recessed forms, curved geometry, coordinated openings and the finishing stages of specialist Sculptural GRG installation.</p></div><div class="ceiling-gallery-grid"><figure><img src="/ceiling-project-circular-recess.webp" alt="Large circular recessed Sculptural GRG form during on-site finishing" width="960" height="1280" loading="lazy"><figcaption><span>01</span> Circular recessed form</figcaption></figure><figure><img src="/ceiling-project-oval-services.webp" alt="Oval Sculptural GRG form with coordinated service openings" width="960" height="1280" loading="lazy"><figcaption><span>02</span> Oval form and coordination</figcaption></figure><figure><img src="/ceiling-project-rectangular-recess.webp" alt="Soft-cornered recessed Sculptural GRG form during installation" width="960" height="1280" loading="lazy"><figcaption><span>03</span> Soft-cornered recessed form</figcaption></figure><figure><img src="/ceiling-project-circular-feature.webp" alt="Circular Sculptural GRG feature documented during finishing works" width="960" height="1280" loading="lazy"><figcaption><span>04</span> Circular feature form</figcaption></figure></div><p class="gallery-note">Project installation photography · Work shown during construction and finishing.</p></section>`;
const ceilingFinishedStyles=".ceiling-finished-section{display:grid;grid-template-columns:minmax(0,520px) minmax(260px,360px);justify-content:start;gap:clamp(28px,4vw,56px);align-items:center;scroll-margin-top:110px}\n.ceiling-finished-copy{max-width:680px}\n.ceiling-finished-copy h2{margin:0 0 18px;font-size:clamp(38px,4vw,60px);line-height:1.08}\n.ceiling-finished-copy p{max-width:50ch;margin:0;color:var(--muted);font-size:16px;line-height:1.7}\n.ceiling-finished-copy>.text-link{display:inline-block;margin-top:20px}\n\n.ceiling-finished-player{position:relative;justify-self:start;width:100%;aspect-ratio:9/16;overflow:hidden;border-radius:4px;background:#151b17}\n.ceiling-finished-player iframe{position:absolute;inset:0;display:block;width:100%;height:100%;border:0}\n@media(max-width:760px){.ceiling-finished-section{grid-template-columns:1fr;gap:32px}.ceiling-finished-copy{max-width:none}.ceiling-finished-player{justify-self:start;max-width:360px}}\n.ceiling-site-gallery .ceiling-site-upload>img{height:auto;aspect-ratio:3/2;object-fit:cover;object-position:center top}";
const ceilingFinishedVideo=`<section id="finished-ceilings" class="section ceiling-finished-section" aria-labelledby="finished-ceilings-title">
<div class="ceiling-finished-copy">
<h2 id="finished-ceilings-title">Finished ceilings.</h2>
<p>Explore completed ceiling work, from clean surface finishes to carefully coordinated lighting and architectural details.</p>
<a class="text-link" href="https://drive.google.com/file/d/1Bz78KUL2yyeWcxWpzzOl4UK_qoslKVQS/view" target="_blank" rel="noopener">Open video ↗</a>

</div>
<div class="ceiling-finished-player"><iframe src="https://drive.google.com/file/d/1Bz78KUL2yyeWcxWpzzOl4UK_qoslKVQS/preview" title="Finished ceiling installation" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>
</section>`;
const hplCeilingGallery=`<section class="section hpl-bento-section" aria-labelledby="hpl-ceiling-title"><div class="hpl-bento-copy"><p class="eyebrow">HPL CEILING TYPE</p><h2 id="hpl-ceiling-title">HPL ceiling systems.<br><em>Subframe to finish.</em></h2><p>On-site HPL ceiling preparation showing metal support framing, exterior soffit coordination and the structure required before final panel installation.</p></div><div class="hpl-bento-grid"><figure class="hpl-bento-feature"><img src="/hpl-ceiling-bento-wide.webp" alt="Exterior HPL ceiling support framing across a balcony elevation" width="1280" height="720" loading="lazy"><figcaption><span>01</span><strong>Exterior soffit framing</strong><small>Primary support grid for HPL ceiling installation.</small></figcaption></figure><figure><img src="/hpl-ceiling-subframe-view.webp" alt="Close view of HPL ceiling subframe beside a waterfront terrace" width="720" height="1279" loading="lazy"><figcaption><span>02</span><strong>Subframe coordination</strong><small>Framing aligned with balcony edges and services.</small></figcaption></figure><figure><img src="/hpl-ceiling-detail-framing.webp" alt="Detailed HPL ceiling framing and wall support structure during construction" width="720" height="1279" loading="lazy"><figcaption><span>03</span><strong>Detail framing</strong><small>Secondary rails prepared for panel fixing.</small></figcaption></figure></div></section>`;
const ceilingBentoItems=[
 [
  2,
  "Linear ceiling detail",
  "A refined ceiling run with clean junctions and integrated lighting."
 ],
 [
  3,
  "Panel and frame study",
  "Ceiling panels organized around the primary support structure."
 ],
 [
  4,
  "Service access detail",
  "Inspection-ready openings resolved within the ceiling layout."
 ],
 [
  5,
  "D1D2",
  "Finished corridor ceiling with recessed lighting at D1D2."
 ],
 [
  6,
  "D1D2",
  "Finished corridor ceiling and moulded details at D1D2."
 ],
 [
  8,
  "Ceiling installation view",
  "Open works showing the ceiling system before final closure."
 ],
 [
  9,
  "Long-span ceiling run",
  "Extended field condition coordinated with interior edges."
 ],
 [
  10,
  "Material junction",
  "Close ceiling reference for board, light and edge transitions."
 ],
 [
  11,
  "The Green View",
  "Staircase and finished ceiling at The Green View."
 ],
 [
  12,
  "Curved ceiling moment",
  "Soft geometry documented for ceiling detailing and execution."
 ],
 [
  13,
  "On-site ceiling finish",
  "Installation reference showing finish direction and field rhythm."
 ],
 [
  14,
  "Wide coordination view",
  "Horizontal ceiling span used to read the complete overhead plane."
 ],
 [
  15,
  "Vertical ceiling reference",
  "Tall view for proportion, height and lighting placement."
 ],
 [
  16,
  "J One Tower",
  "Finished corridor ceiling with recessed lighting at J One Tower."
 ],
 [
  17,
  "Ceiling edge detail",
  "Focused view of edges, reveals and installation finish."
 ]
];
const ceilingBentoLayout=["portrait","wide","large","detail","portrait","wide","portrait","detail","large","wide","portrait","detail","wide","portrait","detail","wide"];
const ceilingBentoGallery=`<section class="section ceiling-bento-section" aria-labelledby="ceiling-bento-title"><div class="gallery-heading ceiling-bento-heading"><p class="eyebrow">CEILING WORKS GALLERY</p><h2 id="ceiling-bento-title">Installed details.<br><em>Curated with rhythm.</em></h2><p>A cleaner bento arrangement of ceiling references, balancing wide coordination views, tall site conditions and focused detail images.</p></div><div class="ceiling-bento-grid">${ceilingBentoItems.map(([file,title,desc],i)=>{const fileNumber=String(file).padStart(2,"0");const label=String(i+1).padStart(2,"0");const cls=` class="ceiling-bento-card ceiling-bento-${ceilingBentoLayout[file-2]||"detail"}"`;return `<figure${cls}><img src="/ceiling-bento-${fileNumber}.webp" alt="${esc(title)}" width="1200" height="1600" loading="lazy"><figcaption><span>${label}</span><strong>${esc(title)}</strong><small>${esc(desc)}</small></figcaption></figure>`}).join("")}</div><p class="gallery-note">Site photography · Ceiling references organized for easier review.</p></section>`;
const expertiseGallery=p=>{
 if(p.id==="grg")return `<section class="section expertise-gallery" aria-labelledby="grg-gallery-title"><div class="gallery-heading"><p class="eyebrow">SCULPTURAL GRG IN DETAIL</p><h2 id="grg-gallery-title">Form, craft and<br><em>finished expression.</em></h2><p>Explore ceiling forms, moulded transitions and decorative wall details that illustrate the possibilities of specialist Sculptural GRG work.</p></div><div class="expertise-gallery-grid"><figure><img src="/arcane-grg.webp" alt="Close view of a layered decorative gypsum ceiling detail" width="1338" height="810" loading="lazy"><figcaption>Decorative ceiling detail</figcaption></figure><figure><img src="/grg-sculptural-ceiling.webp" alt="Illustrative flowing Sculptural GRG ceiling with integrated lighting" width="1672" height="941" loading="lazy"><figcaption>Sculptural ceiling · Illustrative concept</figcaption></figure><figure><img src="/grg-wall-panels.webp" alt="Illustrative moulded Sculptural GRG wall panels and fluted column detail" width="1672" height="941" loading="lazy"><figcaption>Wall panels and column forms · Illustrative concept</figcaption></figure></div></section>${grgProcessGallery}`;
 if(p.id==="ceilings")return hplCeilingGallery;
 return "";
};
// Share the approved site photography with the gallery, preserving each original view.
const galleryGroups={grg:"Sculptural GRG",ceilings:"Ceiling",partitions:"Partition"};
const photo=(category,src,title,description,width,height)=>({category,src,title,description,width,height});
const gallerySets=[
 ceilingSiteItems.map(([title,description,w,h,file])=>photo("ceilings",ceilingPhotoPath(file),title,description,w,h)),
 grgSiteItems.map(([title,description,file,width=1534,height=1025])=>photo("grg",grgPhotoPath(file),title,description,width,height)),
 partitionSiteItems.map(([file,area,title,description,w,h])=>photo("partitions",`/assets/partitions/partition-site-${String(file).padStart(2,"0")}.webp`,title,description,w,h)),
 companyOfficeItems.map(([title,description,file],i)=>photo("office",`/assets/company/${file||`company-office-${String(i+1).padStart(2,"0")}.webp`}`,title,description,i===3?1870:1672,i===3?841:941))
];
gallerySets[2].push(...partitionProgressItems.map(([file,title,description,width=1672,height=941],i)=>photo("partitions",`/assets/partitions/partition-progress-${String(file).padStart(2,"0")}.webp`,title,description,width,height)));
const bentoDimensions=[[1199,1600],[1199,1600],[1199,1600],[882,1280],[853,1280],[1200,1600],[1200,1600],[1200,1600],[1080,1080],[580,580],[525,525],[401,401],[576,1024],[577,1024],[576,1024],[563,1000]];
gallerySets[0].push(...ceilingBentoItems.map(([file,title,description])=>photo("ceilings",`/ceiling-bento-${String(file).padStart(2,"0")}.webp`,title,description,...bentoDimensions[file-2])),
 photo("ceilings","/hpl-ceiling-bento-wide.webp","Exterior soffit framing","Primary support framing for HPL ceiling installation.",1280,720),
 photo("ceilings","/hpl-ceiling-subframe-view.webp","HPL subframe coordination","Ceiling supports aligned with balcony edges and services.",720,1279),
 photo("ceilings","/hpl-ceiling-detail-framing.webp","HPL detail framing","Secondary rails prepared for panel fixing.",720,1279));
gallerySets[1].push(...[
 ["circular-recess","Circular recessed form","Large circular Sculptural GRG recess during on-site finishing."],
 ["oval-services","Oval form and coordination","Oval Sculptural GRG feature with coordinated service openings."],
 ["rectangular-recess","Soft-cornered recessed form","Rounded transitions documented during specialist installation."],
 ["circular-feature","Circular feature form","A circular sculptural feature during finishing works."]
].map(([file,title,description])=>photo("grg",`/ceiling-project-${file}.webp`,title,description,960,1280)),photo("grg","/arcane-grg.webp","Decorative ceiling detail","Layered gypsum profiles and a carefully moulded ceiling border.",1338,810));
// Five marked sculptural ceiling photographs belong only in Sculptural GRG.
const sculpturalGalleryPhotos=new Set(["02","04","09","10","12"].map(number=>`/assets/ceilings/ceiling-detail-${number}.webp`));
for(const set of gallerySets)for(const item of set)if(sculpturalGalleryPhotos.has(item.src))item.category="grg";
// Photos excluded from the public Gallery selection.
const excludedGalleryPhotos=new Set([
 ...["01","02","03","04","07","08"].map(number=>ceilingPhotoPath(`ceiling-site-${number}.webp`)),
 ...["02","03","05","08","09","12","13","16"].map(number=>`/ceiling-bento-${number}.webp`)
]);
const galleryPhotos=Object.keys(galleryGroups).flatMap(category=>gallerySets.flat().filter(p=>p.category===category&&!excludedGalleryPhotos.has(p.src)));
const galleryMain=`<section class="section gallery-simple-intro" aria-labelledby="gallery-title"><h1 id="gallery-title">Gallery</h1><div class="collection-filters" role="group" aria-label="Gallery category" hidden>${Object.entries(galleryGroups).map(([key,label],i)=>`<button type="button" data-gallery-filter="${key}" aria-pressed="${i===0}" aria-controls="gallery-${key}">${label}</button>`).join("")}</div><p id="gallery-count" class="sr-only" role="status" aria-live="polite"></p></section><div id="gallery-collection" class="section gallery-simple-collection">${Object.entries(galleryGroups).map(([key,label])=>`<section id="gallery-${key}" class="collection-category" data-gallery-group="${key}" aria-labelledby="gallery-${key}-title"><h2 id="gallery-${key}-title">${label}</h2><div class="collection-grid">${galleryPhotos.filter(p=>p.category===key).map(p=>`<figure class="collection-card" data-gallery-category="${key}"><a href="${p.src}" data-gallery-photo data-title="${esc(p.title)}" data-description="${esc(p.description)}" aria-label="View ${esc(p.title)}"><div class="collection-image"><img src="${p.src}" alt="${esc(p.description)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async"><span class="collection-expand" aria-hidden="true">↗</span></div></a></figure>`).join("")}</div></section>`).join("")}</div><dialog id="gallery-dialog" class="collection-dialog" aria-labelledby="gallery-preview-title"><div class="collection-dialog-bar"><p id="gallery-position" role="status" aria-live="polite"></p><button type="button" id="gallery-close" aria-label="Close photograph preview" autofocus>×</button></div><img id="gallery-preview" alt=""><div class="collection-dialog-caption"><h2 id="gallery-preview-title"></h2><div class="collection-preview-controls"><button type="button" id="gallery-previous" aria-label="Previous photograph">←</button><button type="button" id="gallery-next" aria-label="Next photograph">→</button></div></div></dialog>`;
const careersMail="mailto:info@arcane.ae?subject="+encodeURIComponent("Careers at Arcane — CV application")+"&body="+encodeURIComponent("Hello Arcane team,\n\nI would like to be considered for a career opportunity.\n\nName:\nRole or discipline:\nYears of experience:\nCurrent location:\n\nI have attached my CV.\n");
const careersMain=`<section id="careers-page" class="careers-page" aria-labelledby="careers-title"><div class="hero career-hero"><img class="hero-image" src="/assets/company/company-office-03-team.webp" alt="Arcane colleagues working together inside the Dubai office" width="1672" height="941" fetchpriority="high"><div class="hero-shade"></div><div class="hero-copy"><p class="eyebrow">CAREERS AT ARCANE · DUBAI, UAE</p><h1 id="careers-title" tabindex="-1">Build with skill.<br><em>Grow with purpose.</em></h1><p>Join a team translating ambitious interior concepts into carefully executed spaces across the UAE.</p><div class="hero-buttons"><a class="button" href="#career-paths">Explore career paths ↓</a><a class="text-link" href="${careersMail}">Email your CV</a></div></div><span class="hero-credit">Arcane workplace · Dubai</span></div><section id="career-intro" class="section career-intro"><div><p class="eyebrow">WORKING AT ARCANE</p><h2>People behind<br><em>every detail.</em></h2></div><div><p class="lead">Arcane brings together specialist craftspeople, engineers, coordinators and office teams around one shared standard: thoughtful work, delivered well.</p><p>Our projects span hospitality, residential, commercial and public-sector environments. Every role contributes to the coordination, quality and care that move an interior from design intent to finished space.</p></div></section><section id="career-paths" class="section career-paths" aria-labelledby="career-paths-title"><div class="career-section-heading"><div><p class="eyebrow">WHERE YOU CAN CONTRIBUTE</p><h2 id="career-paths-title">Experience in action.</h2></div><p>We welcome interest from people whose experience connects with our specialist interior work and the teams that support it.</p></div><div class="career-grid"><article><span>01</span><h3>Site &amp; craft teams</h3><p>Supervision, installation, finishing and specialist craft across Sculptural GRG, ceilings and partition packages.</p></article><article><span>02</span><h3>Engineering &amp; technical</h3><p>Technical coordination, shop drawings, quantity surveying, quality control and project engineering.</p></article><article><span>03</span><h3>Project &amp; commercial</h3><p>Project management, planning, procurement and commercial coordination across active work fronts.</p></article><article><span>04</span><h3>Office &amp; support</h3><p>Finance, administration, human resources and business support that keep teams moving clearly.</p></article></div></section><section class="section career-culture" aria-labelledby="career-culture-title"><figure><img src="/assets/company/company-office-05-team.webp" alt="Arcane colleagues collaborating in a warm modern office" width="1672" height="941" loading="lazy" decoding="async"><figcaption>COLLABORATION / RESPONSIBILITY / CRAFT</figcaption></figure><div><p class="eyebrow">WHAT WE VALUE</p><h2 id="career-culture-title">A shared standard<br><em>of care.</em></h2><ul><li><strong>Craft with discipline</strong><span>Respect the detail, the system behind it and the people delivering it.</span></li><li><strong>Clear coordination</strong><span>Communicate early, resolve interfaces and keep the wider project in view.</span></li><li><strong>Ownership</strong><span>Take responsibility for quality, safety, programme and the commitments you make.</span></li><li><strong>Continuous learning</strong><span>Bring experience, stay curious and help the team improve with every project.</span></li></ul></div></section><section id="career-apply" class="section career-apply" aria-labelledby="career-apply-title"><div><p class="eyebrow">JOIN THE TEAM</p><h2 id="career-apply-title">Your next chapter.<br><em>Built with Arcane.</em></h2></div><div><p>To be considered for current or future opportunities, email your CV and tell us your preferred role or discipline, years of experience and current location.</p><a class="button" href="${careersMail}">Email your CV ↗</a><small>Applications are reviewed according to project needs and role availability.</small></div></section></section>`;
companyMain=companyMain.replace(" hidden","").replace('loading="lazy"','fetchpriority="high"');
companyMain=companyMain.trim().replace(/<\/section>$/,"")+details.workforce()+"</section>";
companyMain=companyMain.trim().replace(/<\/section>$/,"")+`<div class="section reading-section"><div class="reading-heading"><p class="eyebrow">INTERIOR DECORATION IN DUBAI &amp; THE UAE</p><p class="lead">${esc(copy.company.intro)}</p></div><div class="reading-body">${blocks(copy.company.sections)}</div></div>`+related("Three specialist capabilities",serviceLinks(services.map(s=>s.id)))+faq(copy.company.faqs,"About Arcane")+cta()+"</section>";
approachMain=approachMain.replace(" hidden","").replace('loading="lazy"','fetchpriority="high"').replace(/<div class="section editorial-next">[\s\S]*?<\/div>/,"");
approachMain=approachMain.trim().replace(/<\/section>$/,"")+`<div class="section reading-section"><div class="reading-heading"><p class="eyebrow">FROM THE FIRST BRIEF TO THE FINISH</p><p class="lead">${esc(copy.approach.intro)}</p></div><div class="reading-body">${blocks(copy.approach.sections)}</div></div>`+faq(copy.approach.faqs,"Working with our team")+related("Connect the process to the work",serviceLinks(services.map(s=>s.id)))+cta()+"</section>";
homeMain=homeMain.replace('<section id="careers"','<div class="section overview-process-link"><a class="text-link" href="/approach/">Explore our full approach ↗</a></div><section id="careers"');
const portfolioOrder=[...ongoingMenu.map(item=>projects.find(p=>p.id===item.id)),...completedProjects];
function projectNavigation(p,position){
 const index=portfolioOrder.findIndex(q=>q.id===p.id),prev=portfolioOrder[(index+portfolioOrder.length-1)%portfolioOrder.length],next=portfolioOrder[(index+1)%portfolioOrder.length];
 return `<nav class="project-wayfinder project-wayfinder--${position}" aria-label="Browse projects ${position}"><a class="project-step" href="${projectUrl(prev)}" rel="prev"><small>← Previous project</small><span>${esc(prev.name)}</span></a><div class="project-navigation-center"><a class="project-all-link" href="/#projects">All projects</a><details class="project-switcher"><summary>Choose a project ↓</summary><div>${portfolioOrder.map(q=>`<a href="${projectUrl(q)}"${q.id===p.id?' aria-current="page"':''}>${esc(q.name)}</a>`).join('')}</div></details></div><a class="project-step project-step--next" href="${projectUrl(next)}" rel="next"><small>Next project →</small><span>${esc(next.name)}</span></a></nav>`;
}
function projectHeroImage(project){
 const presentation=projectPresentation[project.id];
 if(presentation)return presentation.image;
 if(project.unpictured)return '/assets/company/company-office-01.webp';
 return `/assets/projects/${project.id}-hero.webp`;
}
function detailMain(p,isService){
 const heroImage=p.id==="grg"?"/expertise-ceilings-hero-clean.webp":p.id==="ceilings"?"/assets/ceilings/ceiling-site-10.webp":p.id==="partitions"?"/assets/partitions/partition-hero-20261129.webp":projectHeroImage(p);
 const c=p.content,image=heroImage;
 const h1=esc(p.name);
 const presentation=isService?null:projectPresentation[p.id];
 const heroWidth=presentation?presentation.width:!isService&&p.id==="palm-jebel-ali"?2048:!isService&&p.id==="serenia-living"?547:isService&&p.id==="ceilings"?1529:isService&&p.id==="partitions"?1920:1672;
 const heroHeight=presentation?presentation.height:!isService&&p.id==="palm-jebel-ali"?1152:!isService&&p.id==="serenia-living"?365:isService&&p.id==="ceilings"?1029:isService&&p.id==="partitions"?1080:941;
 const projectHeroAlts={"tilal-al-ghaf-alaya":"Rendering of landscaped villas beside a lagoon at Tilal Al Ghaf Alaya","sky-blade":"Rendering of a glass tower overlooking the Dubai skyline at sunset"};
 const heroAlt=presentation?esc(presentation.alt):!isService&&projectHeroAlts[p.id]?projectHeroAlts[p.id]:isService?(p.id==="ceilings"?"Ceiling with warm cove lighting, linear air slots and integrated downlights":p.id==="partitions"?"Warm interior corridor with moulded wall panels, columns, chandeliers and drapery":"Illustrative interior concept for "+esc(p.name)):`Project visual for ${esc(p.name)}`;
 if(!isService)return `<section id="project-page" class="project-simple" aria-labelledby="project-hero-title">${projectNavigation(p,"top")}<div class="hero project-hero${p.unpictured?' project-hero-unpictured':''}">${p.unpictured?'':`<img id="project-hero-image" class="hero-image" src="${image}" alt="${heroAlt}" width="${heroWidth}" height="${heroHeight}" fetchpriority="high"${presentation?` style="object-position:${presentation.position||'center'}"`:""}>`}<div class="hero-shade"></div><div class="hero-copy"><a class="project-back" href="/#projects">← All projects</a><h1 id="project-hero-title" tabindex="-1">${h1}</h1><div class="hero-buttons"><a class="button" href="/#enquiry">Discuss your project ↗</a></div></div>${presentation?`<a class="hero-credit" href="${esc(presentation.source)}" target="_blank" rel="noopener">${esc(presentation.credit)}</a>`:""}</div>${details.projectDetails(p)}${details.projectGallery(p,image)}${projectNavigation(p,"bottom")}</section>`;
 const facts=isService?p.facts:[["Location",p.location],["Main Contractor",p.contractor]];
 const relatedBlock=isService?related("Relevant project references",projectLinks(c.projects)):(c.services&&c.services.length?related("Explore this specialist expertise",serviceLinks(c.services)):"");
 const moreProjects=isService?"":related("More from the portfolio",projectLinks(projects.filter(q=>q.id!==p.id&&q.group===p.group).slice(0,3).map(q=>q.id)));
 return `<section id="project-page" aria-labelledby="project-hero-title"><div class="hero project-hero"><img id="project-hero-image" class="hero-image" src="${image}" alt="${heroAlt}" width="${heroWidth}" height="${heroHeight}" fetchpriority="high"><div class="hero-shade"></div><div class="hero-copy"><a class="project-back" href="/#${isService?"expertise":"projects"}">← ${isService?"Our expertise":"All projects"}</a><p id="project-hero-location" class="eyebrow">${esc(isService?p.location:p.location+" · "+groupLabel(p.group))}</p><h1 id="project-hero-title" tabindex="-1">${h1}</h1><p id="project-hero-intro">${esc(p.scope)}</p><div class="hero-buttons"><a class="button" href="#project-details">${isService?"Explore this expertise":"Explore the project"} ↓</a><a class="text-link" href="/#enquiry">Discuss ${isService?"your specialist package":"a similar project"}</a></div></div><span class="hero-credit">${isService&&p.id==="ceilings"?"Ceiling detail · Site photography":isService&&p.id==="partitions"?"Partition interior · Supplied visual":isService?"Illustrative interior concept":"Project visual"}</span></div>${isService&&p.id==="ceilings"?ceilingSiteGallery+ceilingFinishedVideo+ceilingBentoGallery:""}${isService&&p.id==="grg"?grgSuppliedGallery+grgSiteGallery:""}${isService&&p.id==="partitions"?partitionSiteGallery+partitionProgressGallery:""}<div id="project-details" class="section project-details"><div><p class="eyebrow">${isService?"OUR SPECIALIST CAPABILITY":"THE IDENTIFIED SPECIALIST PACKAGE"}</p><h2>${esc(c.sections[0][0])}</h2><p id="project-scope" class="lead">${esc(p.scope)}</p></div><dl id="project-facts">${facts.map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></div><div class="section reading-section"><div class="reading-heading"><p class="eyebrow">${isService?"CAPABILITY, PROCESS & APPLICATION":"SCOPE, CONTEXT & COORDINATION"}</p><p class="lead">${esc(isService?"Understand the specialist work, how it connects to the complete interior and what to share for a new project enquiry.":"Explore the scope recorded for "+p.name+" and considerations relevant to a similar specialist interior package.")}</p></div><div class="reading-body">${blocks(c.sections)}</div></div>${isService?expertiseGallery(p):""}${isService?faq(c.faqs,"About this expertise"):""}${relatedBlock}${moreProjects}${cta()}</section>`;
}
const org={"@type":"HomeAndConstructionBusiness","@id":base+"/#organization",name:"Arcane Interior Decorations",url:base+"/",logo:{"@type":"ImageObject",url:base+"/arcane-logo.webp"},image:base+"/arcane-logo.webp",description:"Established in 2004, Arcane Interior Decorations specialises in Sculptural GRG, ceilings and partitions across the UAE.",email:knowledge.contact.email,telephone:knowledge.contact.phone,address:{"@type":"PostalAddress",streetAddress:knowledge.contact.address.replace(", Dubai, UAE",""),addressLocality:"Dubai",addressCountry:"AE"},areaServed:{"@type":"Country",name:"United Arab Emirates"},contactPoint:[{"@type":"ContactPoint",telephone:knowledge.contact.phone,email:knowledge.contact.email,contactType:"Project enquiries",areaServed:"AE"},{"@type":"ContactPoint",telephone:knowledge.contact.whatsapp,url:knowledge.contact.whatsappUrl,contactType:"WhatsApp project enquiries",areaServed:"AE"}]};
const site={"@type":"WebSite","@id":base+"/#website",url:base+"/",name:"Arcane Interior Decorations",publisher:{"@id":org["@id"]},inLanguage:"en"};
const pages=[{url:"/",type:"WebPage",section:"home",title:"Sculptural GRG, Ceilings & Partitions in Dubai, UAE | Arcane",description:"Arcane Interior Decorations: specialist Sculptural GRG, ceiling and partition systems in Dubai and the UAE. Established in 2004. Explore our project portfolio.",name:"Arcane Interior Decorations",main:homeMain,image:"/assets/company/home-office-edited-20261226.webp"},
{url:"/company/",type:"AboutPage",section:"company",title:copy.company.title,description:copy.company.description,name:"The company",main:companyMain,image:"/assets/company/company-wide-office-20261028.webp"},
{url:"/approach/",type:"WebPage",section:"approach",title:copy.approach.title,description:copy.approach.description,name:"Our approach",main:approachMain,image:"/arcane-approach-hero.webp"},
{url:"/gallery/",type:"CollectionPage",section:"gallery",title:"Gallery | Sculptural GRG, Ceiling & Partition | Arcane",description:"Explore Arcane's Sculptural GRG, ceiling and partition photography, organised by category.",name:"Gallery",main:galleryMain,image:"/assets/grg/grg-site-02.webp"},
{url:"/careers/",type:"WebPage",section:"careers",title:"Careers in Interior Decoration & Specialist Contracting | Arcane Dubai",description:"Explore careers at Arcane Interior Decorations in Dubai across site craft, engineering, project delivery, commercial and office support roles.",name:"Careers",main:careersMain,image:"/assets/company/company-office-03-team.webp"}];
for(const p of projects)pages.push({url:projectUrl(p),type:"WebPage",section:"projects",title:p.name+" | Specialist Interior Works | Arcane",description:`Explore Arcane’s specialist scope at ${p.name} in ${p.location}: ${p.scope} View project facts and related expertise.`,name:p.name,main:detailMain(p,false),image:projectHeroImage(p),record:p});
for(const s of services)pages.push({url:serviceUrl(s),type:"WebPage",section:"expertise",title:s.content.title,description:s.content.description,name:s.name,main:detailMain(s,true),image:s.id==="grg"?"/expertise-ceilings-hero-clean.webp":s.id==="ceilings"?"/assets/ceilings/ceiling-site-10.webp":s.id==="partitions"?"/assets/partitions/partition-hero-20261129.webp":"/"+s.image,record:s});
const files={};
for(const page of pages){
 const url=base+page.url;
 const crumbs=[{name:"Home",url:base+"/"}];if(page.record)crumbs.push({name:page.section==="expertise"?"Expertise":"Projects",url:base+"/#"+page.section});if(page.url!=="/")crumbs.push({name:page.name,url});
 const visibleCrumbs=page.url==="/"?"":`<nav class="page-breadcrumb" aria-label="Breadcrumb">${crumbs.map((c,i)=>i===crumbs.length-1?`<span aria-current="page">${esc(c.name)}</span>`:`<a href="${c.url.replace(base,"")}">${esc(c.name)}</a><span aria-hidden="true">/</span>`).join("")}</nav>`;
 if(visibleCrumbs)page.main=page.main.replace('</div><section class="section partition-site-gallery"','</div>'+visibleCrumbs+'<section class="section partition-site-gallery"').replace('</div><section class="section ceiling-site-gallery"','</div>'+visibleCrumbs+'<section class="section ceiling-site-gallery"').replace('</div><section class="section grg-site-gallery"','</div>'+visibleCrumbs+'<section class="section grg-site-gallery"').replace('</div><section class="section ceiling-bento-section"','</div>'+visibleCrumbs+'<section class="section ceiling-bento-section"').replace('</div><div id="project-details"','</div>'+visibleCrumbs+'<div id="project-details"').replace('</div><section class="section company-office-gallery"','</div>'+visibleCrumbs+'<section class="section company-office-gallery"').replace('</div><section id="company-details"','</div>'+visibleCrumbs+'<section id="company-details"').replace('</div><section id="approach-details"','</div>'+visibleCrumbs+'<section id="approach-details"').replace('</div><section id="career-intro"','</div>'+visibleCrumbs+'<section id="career-intro"');
 const web={"@type":page.type,"@id":url+"#webpage",url,name:page.title,description:page.description,isPartOf:{"@id":site["@id"]},publisher:{"@id":org["@id"]},inLanguage:"en"};
 const graph=[{...org},site,web];
 if(page.section==="gallery"){const collection={"@type":"ImageGallery","@id":url+"#collection",name:"Arcane Sculptural GRG, ceiling and partition photography",image:galleryPhotos.map(p=>({"@type":"ImageObject",contentUrl:base+p.src,name:p.title,caption:p.description,width:p.width,height:p.height}))};graph.push(collection);web.mainEntity={"@id":collection["@id"]};}
 if(page.url!=="/"){graph.push({"@type":"BreadcrumbList","@id":url+"#breadcrumbs",itemListElement:crumbs.map((c,i)=>({"@type":"ListItem",position:i+1,name:c.name,item:c.url}))});web.breadcrumb={"@id":url+"#breadcrumbs"};}
 if(page.section==="company")web.about={"@id":org["@id"]};
 if(page.section==="expertise"){const s=page.record,entity={"@type":"Service","@id":url+"#service",name:s.name,serviceType:s.name,description:s.scope,url,provider:{"@id":org["@id"]},areaServed:{"@type":"Country",name:"United Arab Emirates"},mainEntityOfPage:{"@id":web["@id"]}};graph.push(entity);web.mainEntity={"@id":entity["@id"]};}
 if(page.section==="projects")web.about={"@type":"Thing",name:page.record.name,description:page.record.scope};
 if(page.section==="home")graph.push({"@type":"ItemList",name:"Arcane specialist expertise",itemListElement:services.map((s,i)=>({"@type":"ListItem",position:i+1,url:base+serviceUrl(s),name:s.name}))});
 let html=shell.replace(/<main id="main">[\s\S]*?<\/main>/,`<main id="main">${page.main}</main>`).replace("<body>",`<body data-page-section="${page.section}"${["company","approach"].includes(page.section)?' class="editorial-view"':page.record?' class="project-view"':""}>`);
 html=html.replace('arcane.css?v=navbar-remove-approach-28','arcane.css?v=company-project-details-34');
 html=html.replace(/<title>.*?<\/title>/,`<title>${esc(page.title)}</title>`).replace(/<meta name="description" content="[^"]*">/,`<meta name="description" content="${esc(page.description)}">`).replace(/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`);
 const metadata=`<meta name="robots" content="index, follow, max-image-preview:large"><meta property="og:type" content="website"><meta property="og:locale" content="en_AE"><meta property="og:site_name" content="Arcane Interior Decorations"><meta property="og:title" content="${esc(page.title)}"><meta property="og:description" content="${esc(page.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base+page.image}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(page.title)}"><meta name="twitter:description" content="${esc(page.description)}"><meta name="twitter:image" content="${base+page.image}"><script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@graph":seo.enrichGraph(page,graph,services)}).replace(/</g,"\\u003c")}</script>`;
 html=html.replace("</head>",metadata+"</head>");
 if(page.section==="gallery")html=html.replace('</head>','<script defer src="/arcane-gallery.js?v=gallery-categories-24"></script></head>');
 if(page.section==="home"){
  html=html.replace('src="/assets/company/company-office-01.webp" alt="" width="1280" height="720"','src="/assets/company/home-office-edited-20261226.webp" alt="" width="1672" height="941"');
  html=html.replace('arcane.js?v=navbar-remove-approach-28','arcane.js?v=project-concierge-29');
  html=html.replace('</head>','<link rel="stylesheet" href="/arcane-enquiry.css?v=concierge-motion-2"><script defer src="/arcane-enquiry.js?v=email-draft-20261027"></script></head>');
  html=html.replace('</body>',fs.readFileSync(path.join(root,'templates/enquiry-dialog.html'),'utf8')+'\n</body>');
 }
 if(page.section==="expertise"&&page.record.id==="ceilings")html=html.replace("</head>",`<style>${ceilingFinishedStyles}</style></head>`);
 if(page.section==="expertise"&&page.record.id==="partitions")html=html.replace("arcane.css?v=navbar-remove-approach-28","arcane.css?v=gallery-image-fit-32");
 if(page.section==="expertise"&&page.record.id==="partitions")html=html.replace("</head>",`<style>${partitionApprovedStyles}</style></head>`);
 if(page.section==="expertise"&&page.record.id==="grg")html=html.replace("arcane.css?v=navbar-remove-approach-28","arcane.css?v=gallery-image-fit-32");
 if(page.section==="expertise"&&page.record.id==="grg")html=html.replace("</head>",`<style>${grgSuppliedStyles}</style></head>`);
 files[page.url.endsWith('.html')?page.url.slice(1):(page.url==="/"?"":page.url.slice(1))+"index.html"]=html;
}
files["gallery.html"]=files["gallery/index.html"];
files["approach.html"]=files["approach/index.html"];
files["arcane-knowledge.js"]="/* Shared website facts and page content. Generated by scripts/build-pages.cjs. */\n(function(){\nconst knowledge="+JSON.stringify(knowledge,null,2)+";\nif(typeof module!=='undefined'&&module.exports)module.exports=knowledge;else window.ArcaneKnowledge=knowledge;\n})();\n";
for(const id of withdrawnProjects)files[id+".html"]='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url=/#projects"><link rel="canonical" href="https://www.arcane.ae/"><title>Arcane projects</title></head><body><a href="/#projects">View the current project portfolio</a></body></html>';
files["sitemap.xml"]=seo.sitemap(pages);
files["robots.txt"]="User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /templates/\nDisallow: /content/\nDisallow: /scripts/\nSitemap: "+base+"/sitemap.xml\n";
files["content/page-manifest.json"]=JSON.stringify(pages.map(({url,title,description,section})=>({url,title,description,section})),null,2)+"\n";
return files;
};
const knowledge=require('../arcane-knowledge.js');const copy=JSON.parse(fs.readFileSync(path.join(root,'content/site-copy.json'),'utf8'));const navbar=fs.readFileSync(path.join(root,'templates/navbar.html'),'utf8').trim();const template=fs.readFileSync(path.join(root,'templates/site.html'),'utf8').replace('<!-- SHARED_NAVBAR -->',navbar);
const files=generatePages(knowledge,copy,template);for(const [name,content]of Object.entries(files)){const destination=path.join(root,name);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,content);}
console.log(`Built ${Object.keys(files).filter(name=>name.endsWith('index.html')).length} static pages, metadata, schema, sitemap and shared assistant knowledge.`);


