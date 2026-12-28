(() => {
  "use strict";

  const CATEGORIES = ["Mochila","Refugio","Descanso","Cocina","Alimentación","Agua","Ropa","Orientación","Iluminación","Higiene","Primeros auxilios","Seguridad","Otros"];
  const app = document.querySelector("#app");
  const itemDialog = document.querySelector("#itemDialog");
  const tripDialog = document.querySelector("#tripDialog");
  const detailDialog = document.querySelector("#detailDialog");
  let db;
  let gear = [];
  let entries = [];
  let currentView = "home";
  let gearFilter = "Todos";
  let currentGuide = null;
  let prepItems = [];

  const seedGear = [
    {id:cryptoId(),name:"Mochila 40 L",category:"Mochila",quantity:1,weight:1200,prepared:false,notes:"Ajustar correas antes de salir"},
    {id:cryptoId(),name:"Tienda ligero 2 personas",category:"Refugio",quantity:1,weight:1700,prepared:false,notes:"Comprobar costuras y piquetas"},
    {id:cryptoId(),name:"Saco de dormir 5°C",category:"Descanso",quantity:1,weight:850,prepared:true,notes:"Seco y guardado"},
    {id:cryptoId(),name:"Esterilla ligera",category:"Descanso",quantity:1,weight:380,prepared:false,notes:"Comprobar válvula"},
    {id:cryptoId(),name:"Hornillo compacto",category:"Cocina",quantity:1,weight:90,prepared:false,notes:"Uso permitido solo donde esté autorizado"},
    {id:cryptoId(),name:"Bidón de agua",category:"Agua",quantity:2,weight:80,prepared:false,notes:"Peso sin líquido"},
    {id:cryptoId(),name:"Frontal",category:"Iluminación",quantity:1,weight:75,prepared:true,notes:"Llevar pilas de repuesto"},
    {id:cryptoId(),name:"Mapa y brújula",category:"Orientación",quantity:1,weight:150,prepared:false,notes:"Revisar ruta y alternativas"},
    {id:cryptoId(),name:"Botiquín personal",category:"Primeros auxilios",quantity:1,weight:350,prepared:false,notes:"Revisar caducidad"}
  ];

  const guides = [
    {title:"ORIENTACIÓN",ref:"FN-01",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=70",summary:"Brújula, mapa y referencias para mantener el rumbo.",sections:[
      ["Uso básico de la brújula","Mantén la brújula nivelada y alejada de objetos metálicos o electrónicos mientras tomas una referencia. Compara siempre el rumbo con el mapa y una estimación de la distancia.","No sigas una aguja sin confirmar tu posición. Valora el terreno, la visibilidad y posibles alternativas."]
      ,["Lectura de mapas","Identifica curvas de nivel, hidrografía, caminos, puntos altos y elementos artificiales. Antes de salir, prepara hitos claros y puntos de abandono.","Una posición aproximada no sustituye la coordinación local ni las condiciones reales."]
    ]},
    {title:"REFUGIOS",ref:"FN-02",image:"https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=70",summary:"Elección responsable del lugar de pernocta.",sections:[
      ["Tipos de refugio","Tienda, bivaque o refugio gestionado requieren distintos niveles de preparación. Comprueba horarios, capacidad y normativa antes de contar con un refugio.","No asumas que una zona permite acampada. Verifica las restricciones vigentes."]
      ,["Lugar de pernocta","Busca terreno estable, drenado y protegido sin dañar vegetación. Evita cauces secos, zonas expuestas y árboles inestables.","Respeta distancias, señales y condiciones locales."]
    ]},
    {title:"NUDOS",ref:"FN-03",image:"https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=70",summary:"Nudos útiles para asegurar y organizar el equipo.",sections:[
      ["Nudo ocho","Útil para formar una lazada fija al extremo de una cuerda. La práctica y la inspección son esenciales.","Hazlo bajo supervisión y verifica siempre carga, desgaste y sistema completo."]
      ,["Ballestrinque y as de guía","El ballestrinque sirve para unir el extremo de una cuerda a un objeto; el as de guía forma una lazada de posición estable.","No improvises usos para los que no tengas formación. Asegura cualquier sistema con comprobaciones adecuadas."]
    ]},
    {title:"AGUA",ref:"FN-04",image:"https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=70",summary:"Estimaciones y tratamiento responsable.",sections:[
      ["Necesidades de hidratación","El consumo varía con la persona, el calor, el frío, la carga y el esfuerzo. Lleva una reserva ajustada al recorrido y confirma fuentes fiables.","No uses una cifra fija como garantía de seguridad."]
      ,["Filtrado y desinfección","Filtra partículas y aplica el método de tratamiento recomendado por el fabricante o las autoridades. Inspecciona el equipo antes de salir.","No bebas agua natural sin tratar. Una apariencia clara no demuestra que sea segura."]
    ]},
    {title:"COCINA DE MONTAÑA",ref:"FN-05",image:"https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=900&q=70",summary:"Comidas sencillas y gestión cuidadosa del combustible.",sections:[
      ["Organización","Planifica comidas fáciles de preparar y adapta cantidades a la duración, el esfuerzo y la conservación disponible.","No pruebes alimentos dudosos ni consumes plantas silvestres desconocidas."]
      ,["Combustible y conservación","Transporta combustibles en envases adecuados y lejos de fuentes de calor. Mantén los alimentos en envases cerrados.","No enciendas fuego si está prohibido o existe riesgo de incendio."]
    ]},
    {title:"PRIMEROS AUXILIOS",ref:"FN-06",image:"https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=70",summary:"Preparación, prevención y respuesta.",sections:[
      ["Botiquín","Incluye elementos para tus necesidades conocidas y una guía básica. Revisa caducidades y registra alergias o medicación relevante.","Adapta el botiquín a la actividad y al tamaño del grupo."]
      ,["Ampollas, frío y calor","Previene rozaduras comprobando calzado y mantén la ropa seca. Ante síntomas graves de frío o calor busca ayuda y aplica recursos profesionales.","Si hay dificultad para respirar, confusión, pérdida de consciencia o empeoramiento rápido, llama al 112."]
    ]},
    {title:"MATERIAL",ref:"FN-07",image:"https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=70",summary:"Elección y mantenimiento del equipo.",sections:[
      ["Tienda, saco y esterilla","Elige cada pieza según el clima real, el tipo de terreno y tu experiencia. Comprueba peso, ventilación, aislamiento y compatibilidad.","El equipo más ligero no siempre es el más apropiado."]
      ,["Ropa por capas","Combina una capa interior que gestione humedad, una capa aislante y una protección exterior adecuada al pronóstico.","No improvises sustituciones críticas sin comprobar su comportamiento."]
    ]},
    {title:"MÍNIMO IMPACTO",ref:"FN-08",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=70",summary:"Reducir el impacto y respetar la naturaleza.",sections:[
      ["Residuos y fauna","Lleva los residuos fuera del entorno, evita ruidos y mantén distancia de animales. Usa senderos establecidos y superficies resistentes.","No alimentes fauna ni recojas especies protegidas."]
      ,["Normativa","Consulta restricciones municipales, de parques y propietarios antes de salir. Las reglas pueden cambiar por temporada, incendio o conservación.","Vivir en el entorno implica adaptarse a sus normas."]
    ]}
  ];

  function cryptoId(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now()+"-"+Math.random()); }

  function openDB(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open("vivac-kit-db",1);
      req.onupgradeneeded=()=>{ const d=req.result; if(!d.objectStoreNames.contains("gear"))d.createObjectStore("gear",{keyPath:"id"}); if(!d.objectStoreNames.contains("diary"))d.createObjectStore("diary",{keyPath:"id"}); };
      req.onsuccess=()=>resolve(req.result); req.onerror=()=>reject(req.error);
    });
  }
  function store(name){ return db.transaction(name,"readonly").objectStore(name); }
  function put(name,value){ return new Promise((resolve,reject)=>{ const r=db.transaction(name,"readwrite").objectStore(name).put(value); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); }); }
  function remove(name,id){ return new Promise((resolve,reject)=>{ const r=db.transaction(name,"readwrite").objectStore(name).delete(id); r.onsuccess=()=>resolve(); r.onerror=()=>reject(r.error); }); }
  function getAll(name){ return new Promise((resolve,reject)=>{ const r=store(name).getAll(); r.onsuccess=()=>resolve(r.result); r.onerror=()=>reject(r.error); }); }

  async function init(){
    db=await openDB();
    gear=await getAll("gear");
    entries=await getAll("diary");
    if(!gear.length){ for(const g of seedGear) await put("gear",g); gear=[...seedGear]; }
    document.querySelector("#itemCategory").innerHTML=CATEGORIES.map(c=>`<option>${c}</option>`).join("");
    bind();
    renderView("home");
    if("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
  }

  function bind(){
    document.addEventListener("click",e=>{
      const nav=e.target.closest("[data-view]");
      if(nav){ renderView(nav.dataset.view); return; }
      if(e.target.matches("[data-close-dialog]")) e.target.closest("dialog").close();
    });
    document.querySelectorAll(".bottom-nav button").forEach(b=>b.addEventListener("click",()=>renderView(b.dataset.view)));
    document.querySelector("#emergencyBtn").addEventListener("click",()=>{ alert("Emergencias España: 112\nEn caso de riesgo, activa la ubicación solo si te pide el servicio de emergencias."); });

    document.querySelector("#itemForm").addEventListener("submit",async e=>{
      e.preventedDefault?.();
      e.preventDefault();
      const f=new FormData(e.target);
      const item={id:f.get("id")||cryptoId(),name:f.get("name").trim(),category:f.get("category"),quantity:Number(f.get("quantity")),weight:Number(f.get("weight")),notes:f.get("notes").trim(),prepared:gear.find(g=>g.id===f.get("id"))?.prepared||false};
      await put("gear",item); gear=await getAll("gear"); itemDialog.close(); renderView("gear");
    });
    document.querySelector("#tripForm").addEventListener("submit",async e=>{
      e.preventDefault();
      const f=new FormData(e.target); const id=f.get("id");
      const old=entries.find(x=>x.id===id);
      const photoFiles=[...f.getAll("photos")].filter(x=>x&&x.size);
      const photos=[];
      for(const file of photoFiles) photos.push(await blobToDataURL(file));
      const entry={id:id||cryptoId(),title:f.get("title").trim(),date:f.get("date"),place:f.get("place").trim(),description:f.get("description").trim(),observations:f.get("observations").trim(),duration:f.get("duration").trim(),gear:f.get("gear").trim(),photos:old?(photoFiles.length?[...old.photos,...photos]:old.photos):photos,updatedAt:Date.now()};
      await put("diary",entry); entries=await getAll("diary"); tripDialog.close(); renderView("diary");
    });
  }
  function blobToDataURL(blob){ return new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(blob); }); }

  function renderView(view){
    currentView=view;
    document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
    if(view==="home")renderHome(); if(view==="gear")renderGear(); if(view==="guides")renderGuides(); if(view==="prepare")renderPrepare(); if(view==="diary")renderDiary();
    app.scrollTo?.(0,0); window.scrollTo({top:0,behavior:"instant"});
  }

  function pct(){ const total=gear.length; return total?Math.round(gear.filter(g=>g.prepared).length/total*100):0; }
  function formatWeight(g){ return g>=1000?(g/1000).toFixed(2)+" kg":g+" g"; }

  function renderHome(){
    const p=pct();
    app.innerHTML=`<section class="hero">
      <img src="https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=82" alt="Vivac de montaña al aire libre" onerror="this.style.opacity=.15">
      <div class="hero-overlay"><div class="section-kicker" style="color:#f1eee4">FIELD NOTES / 01</div><h1>Prepara tu próxima salida</h1><p>Cuaderno de campo y equipo personal</p></div>
    </section>
    <section class="readiness"><div class="readiness-row"><span><small>MOCHILA</small><br><strong>${p}%</strong></span><small>${gear.filter(g=>g.prepared).length} / ${gear.length} preparados</small></div><div class="progress"><span style="width:${p}%"></span></div></section>
    <section class="home-grid">
      ${[
        ["gear","MI MOCHILA","Inventario personal","02"],
        ["guides","GUÍAS DE CAMPO","Consulta editorial","03"],
        ["prepare","PREPARAR MI VIVAC","Lista orientativa","04"],
        ["diary","DIARIO DE AVENTURAS","Notas de salida","05"]
      ].map(x=>`<button class="home-card" data-view="${x[0]}"><b>SECCIÓN ${x[3]}</b><strong>${x[1]}</strong><i>${x[2]} →</i></button>`).join("")}
    </section>
    <p class="data-note">Tus datos se guardan en este dispositivo mediante almacenamiento local. Borrar los datos del navegador puede provocar su pérdida.</p>`;
  }

  function renderGear(){
    const total=gear.reduce((n,g)=>n+g.weight*g.quantity,0);
    const prepared=gear.filter(g=>g.prepared).reduce((n,g)=>n+g.weight*g.quantity,0);
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 02</div><h1>Mi mochila</h1></div><button class="primary" id="addGear">+ Añadir</button></div>
      <div class="stats"><div class="stat"><span>Peso total</span><strong>${formatWeight(total)}</strong></div><div class="stat"><span>Preparado</span><strong>${formatWeight(prepared)}</strong></div><div class="stat"><span>Preparación</span><strong>${pct()}%</strong></div></div>
      <div class="filters">${["Todos",...CATEGORIES].map(c=>`<button class="${gearFilter===c?"active":""}" data-filter="${c}">${c}</button>`).join("")}</div>
      <div class="gear-list">${gear.filter(g=>gearFilter==="Todos"||g.category===gearFilter).map(g=>`<div class="gear-row"><input type="checkbox" data-prepare="${g.id}" ${g.prepared?"checked":""}><div><h3>${escapeHTML(g.name)}</h3><p>${g.category} · ×${g.quantity} · ${formatWeight(g.weight*g.quantity)}</p></div><div class="gear-actions"><button data-edit="${g.id}" aria-label="Editar">Edit</button><button data-delete="${g.id}" aria-label="Eliminar">Del</button></div></div>`).join("")||'<p>No hay objetos en esta categoría.</p>'}</div>`;
    document.querySelector("#addGear").onclick=()=>openItem();
    app.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{gearFilter=b.dataset.filter;renderGear();});
    app.querySelectorAll("[data-prepare]").forEach(c=>c.onchange=async()=>{const g=gear.find(x=>x.id===c.dataset.prepare);g.prepared=c.checked;await put("gear",g);renderGear();});
    app.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openItem(gear.find(g=>g.id===b.dataset.edit)));
    app.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("¿Eliminar este objeto?")){await remove("gear",b.dataset.delete);gear=await getAll("gear");renderGear();}});
  }

  function openItem(item){
    const f=document.querySelector("#itemForm");
    f.reset(); f.elements.id.value=item?.id||""; f.elements.name.value=item?.name||""; f.elements.category.value=item?.category||CATEGORIES[0]; f.elements.quantity.value=item?.quantity||1; f.elements.weight.value=item?.weight||0; f.elements.notes.value=item?.notes||"";
    document.querySelector("#itemDialogTitle").textContent=item?"Editar material":"Añadir material"; itemDialog.showModal();
  }

  function renderGuides(){
    if(currentGuide!==null){ renderGuideDetail(); return; }
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 03</div><h1>Guías de campo</h1></div></div><div class="guide-grid">${guides.map((g,i)=>`<button class="guide-card" data-guide="${i}"><img src="${g.image}" alt="" onerror="this.style.visibility='hidden'"><div><span>${g.ref}</span><h2>${g.title}</h2><p>${g.summary}</p></div></button>`).join("")}</div>`;
    app.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>{currentGuide=Number(b.dataset.guide);renderGuides();});
  }
  function renderGuideDetail(){
    const g=guides[currentGuide];
    app.innerHTML=`<div class="page-heading"><button class="secondary" id="guideBack">← Todas</button><span>${g.ref}</span></div><section class="guide-detail"><img src="${g.image}" alt="" onerror="this.style.visibility='hidden'"><article><div class="section-kicker">${g.ref}</div><h1>${g.title}</h1><p>${g.summary}</p>${g.sections.map(s=>`<h3>${s[0]}</h3><p>${s[1]}</p><div class="warning">${s[2]}</div>`).join("")}<p class="data-note">Consulta fuentes locales y normativa vigente antes de salir. Esta guía no sustituye formación ni asesoramiento profesional.</p></article></section>`;
    document.querySelector("#guideBack").onclick=()=>{currentGuide=null;renderGuides();};
  }

  function renderPrepare(){
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 04</div><h1>Preparar mi vivac</h1></div></div>
      <form class="trip-form" id="prepareForm"><div class="form-grid">
      <label>Nombre de salida<input name="name" placeholder="Ej. Noche en la sierra" required></label>
      <label>Número de participantes<input name="people" type="number" min="1" value="1" required></label>
      <label>Duración<select name="duration"><option value="day">Excursión de un día</option><option value="night" selected>Una noche</option><option value="days">Varios días</option></select></label>
      <label>Estación<select name="season"><option>Primavera</option><option>Verano</option><option>Otoño</option><option>Invierno</option></select></label>
      <label>Tipo de terreno<select name="terrain"><option>Sendero</option><option>Montaña media</option><option>Alta montaña</option><option>Bosque</option><option>Costa</option></select></label>
      <label>Pernocta<select name="overnight"><option>Tienda</option><option>Bivac</option><option>Refugio gestionado</option></select></label>
      <label>Condiciones<select name="weather"><option>Seco y templado</option><option>Calor</option><option>Frío</option><option>Lluvia</option><option>Viento</option><option>Nieve</option></select></label>
      </div><button class="primary full" type="submit">Generar lista orientativa</button></form><div id="tripResult"></div>`;
    document.querySelector("#prepareForm").onsubmit=e=>{e.preventDefault();generatePrep(new FormData(e.target));};
  }

  function generatePrep(f){
    const duration=f.get("duration"), weather=f.get("weather"), season=f.get("season"), people=Number(f.get("people"));
    const base=[
      ["Refugio",f.get("overnight"),"Comprobar permiso y normativa antes de pernoctar"],
      ["Descanso","Saco, esterilla y ropa de dormir","Ajustar aislamiento al pronóstico"],
      ["Ropa","Capas interior, aislamiento y protección exterior","Incluir ropa seca adicional"],
      ["Alimentación","Comidas y snacks según duración","Ajustar a esfuerzo y necesidades personales"],
      ["Agua","Envases y reserva planificada","Estimación orientativa: 1–2 L por persona para uso básico diurno"],
      ["Cocina","Utensilios y método de comida","Solo usar fuego o hornillo donde esté permitido"],
      ["Orientación","Mapa, brújula y ruta descargada","Llevar alternativa y hora de abandono"],
      ["Seguridad","Botiquín, frontal y aviso de ruta","Confirmar cobertura y punto de ayuda"],
      ["Higiene","Productos compactos y bolsa de residuos","Sacar todos los residuos"]
    ];
    if(duration==="night")base.splice(2,0,["Descanso","Cambios húmedo/seco","Prever ropa seca para la noche"]);
    if(duration==="days")base.push(["Alimentación","Reposición planificada","No asumir disponibilidad de suministros"]);
    if(weather==="Frío"||weather==="Nieve"||season==="Invierno")base.push(["Ropa","Protección térmica y recambio seco","Valoración profesional si las condiciones superan tu experiencia"]);
    if(weather==="Calor")base.push(["Agua","Reserva adicional y protección solar","Distribuir pausas según esfuerzo y calor real"]);
    prepItems=base.map((b,i)=>({id:cryptoId(),category:b[0],name:b[1],tip:b[2],prepared:false}));
    document.querySelector("#tripResult").innerHTML=`<div class="trip-result"><div class="estimate"><strong>Estimación, no garantía de seguridad.</strong> Agua y comida dependen de la persona, clima, esfuerzo y disponibilidad. Aumenta o reduce el plan solo después de comprobar fuentes fiables y tu preparación.</div><div class="prep-list">${prepItems.map((x,i)=>`<div class="prep-item"><input type="checkbox" data-prep="${i}"><div><strong>${x.category}</strong><br><small>${x.name}</small></div><button data-addprep="${i}">Añadir</button></div><div class="estimate" style="margin:0;border-width:0 0 1px 1px">${x.tip}</div>`).join("")}</div></div>`;
    document.querySelectorAll("[data-prep]").forEach(c=>c.onchange=()=>{prepItems[Number(c.dataset.prep)].prepared=c.checked;});
    document.querySelectorAll("[data-addprep]").forEach(b=>b.onclick=async()=>{const x=prepItems[Number(b.dataset.addprep)];await put("gear",{id:cryptoId(),name:x.name,category:x.category,quantity:1,weight:0,prepared:x.prepared,notes:`Preparado desde el vivac: ${document.querySelector('[name=name]').value}`});gear=await getAll("gear");b.textContent="Añadido";b.disabled=true;});
  }

  function renderDiary(){
    entries.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 05</div><h1>Diario de aventuras</h1></div><button class="primary" id="addTrip">+ Nueva</button></div>
      <div class="diary-list">${entries.map(e=>`<button class="diary-card" data-entry="${e.id}">${e.photos?.[0]?`<img src="${e.photos[0]}" alt="">`:`<div class="diary-placeholder">${(e.place||e.title||"VK").slice(0,2).toUpperCase()}</div>`}<div><span>${formatDate(e.date)} · ${escapeHTML(e.duration||"Sin duración")}</span><h2>${escapeHTML(e.title)}</h2><p>${escapeHTML(e.description||e.observations||"Sin descripción")}</p></div></button>`).join("")||'<p>Aún no hay aventuras registradas.</p>'}</div>`;
    document.querySelector("#addTrip").onclick=()=>openTrip();
    app.querySelectorAll("[data-entry]").forEach(b=>b.onclick=()=>openEntryDetail(entries.find(e=>e.id===b.dataset.entry)));
  }

  function openTrip(entry){
    const f=document.querySelector("#tripForm"); f.reset(); f.elements.id.value=entry?.id||""; f.elements.title.value=entry?.title||""; f.elements.date.value=entry?.date||new Date().toISOString().slice(0,10); f.elements.place.value=entry?.place||""; f.elements.duration.value=entry?.duration||""; f.elements.description.value=entry?.description||""; f.elements.observations.value=entry?.observations||""; f.elements.gear.value=entry?.gear||"";
    document.querySelector("#tripDialogTitle").textContent=entry?"Editar aventura":"Nueva aventura"; tripDialog.showModal();
  }
  function openEntryDetail(e){
    detailDialog.innerHTML="";
    detailDialog.innerHTML=`<div class="dialog-header" style="margin:0;padding:10px 16px"><h2>${escapeHTML(e.title)}</h2><button type="button" class="icon-btn" data-close-detail>×</button></div><article style="padding:16px"><small>${formatDate(e.date)} · ${escapeHTML(e.place||"Lugar no indicado")}</small><h3>Descripción</h3><p>${escapeHTML(e.description||"Sin descripción")}</p><h3>Observaciones</h3><p>${escapeHTML(e.observations||"Sin observaciones")}</p><h3>Duración y material</h3><p>${escapeHTML(e.duration||"Sin duración")}<br>${escapeHTML(e.gear||"Sin material indicado")}</p>${e.photos?.length?`<div class="detail-photo-grid">${e.photos.map(p=>`<img src="${p}" alt="Fotografía de la aventura">`).join("")}</div>`:""}<div style="display:flex;gap:8px"><button class="secondary" id="editEntry">Editar</button><button class="primary" id="deleteEntry">Eliminar</button></div></article>`;
    detailDialog.showModal();
    detailDialog.querySelector("[data-close-detail]").onclick=()=>detailDialog.close();
    detailDialog.querySelector("#editEntry").onclick=()=>{detailDialog.close();openTrip(e);};
    detailDialog.querySelector("#deleteEntry").onclick=async()=>{if(confirm("¿Eliminar esta aventura?")){await remove("diary",e.id);entries=await getAll("diary");detailDialog.close();renderDiary();}};
  }
  function formatDate(s){ if(!s)return "Fecha no indicada"; const d=new Date(s+"T12:00:00"); return d.toLocaleDateString("es-ES",{day:"2-digit",month:"short",year:"numeric"}); }
  function escapeHTML(s){ const div=document.createElement("div"); div.textContent=s||""; return div.innerHTML; }

  document.querySelectorAll("[data-close-dialog]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  init().catch(err=>{app.innerHTML=`<h1>No se pudo abrir el cuaderno</h1><p>${escapeHTML(err.message)}</p>`;});
})();
