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
  let homeSettings = {id:"home",title:"Prepara tu próxima salida",subtitle:"Cuaderno de campo y equipo personal",image:"https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=1200&q=82"};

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
    {title:"NUDOS",ref:"FN-03",image:"https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=900&q=70",summary:"Nudos básicos para campamento y organización de cuerdas.",sections:[
      ["Ocho de tope","Nudo de tope para impedir que el extremo pase por una abertura compatible. El chicote dibuja un recorrido en forma de ocho alrededor del firme.","No es un nudo de encordamiento ni un sistema de aseguramiento. No lo uses para detener caídas o sostener personas.",["Forma una gaza cruzando el chicote por delante del firme.","Rodea el firme con el chicote, pasando por detrás.","Introduce el chicote por la primera gaza, desde el lado por el que se ha formado el cruce.","Ajusta poco a poco y comprueba que queda una figura clara de ocho."]],
      ["As de guía","Forma una gaza fija alrededor de un objeto o en el extremo de una cuerda. Es importante vestir el nudo y dejar un chicote suficiente.","Puede aflojarse o volcar si está mal vestido o sometido a cargas variables. No lo uses en escalada, rescate ni para sostener personas.",["Forma una pequeña gaza en el firme, dejando el chicote libre.","Pasa el chicote por la gaza desde abajo hacia arriba.","Lleva el chicote por detrás del firme y rodea ese tramo.","Vuelve a pasar el chicote hacia abajo por la misma gaza y ajusta sujetando la gaza."]],
      ["Ballestrinque","Amarre rápido para fijar provisionalmente una cuerda a un poste. Su comportamiento depende del material, la superficie y la dirección de la carga.","Puede deslizarse o aflojarse; no es un anclaje de seguridad ni debe soportar personas.",["Da una vuelta completa alrededor del poste.","Cruza la cuerda por encima del primer tramo para formar una X.","Da otra vuelta y lleva el chicote por debajo del cruce central.","Ajusta las dos vueltas y comprueba que no se desplaza."]],
      ["Nudo llano","Une dos cabos de diámetro y material similares en usos ligeros, por ejemplo cerrar un paquete. No es apropiado para unir cuerdas de seguridad.","Puede volcarse con materiales o diámetros distintos. No lo uses en escalada, rescate ni cargas críticas.",["Cruza el cabo derecho sobre el izquierdo y pasa por debajo.","Cruza ahora el cabo izquierdo sobre el derecho.","Pasa por debajo en sentido contrario al primer cruce.","Ajusta dejando los dos chicotes paralelos al firme."]],
      ["Tensión y cuidado de cuerdas","Para tensar un toldo ligero, utiliza sistemas comerciales adecuados o aprende un tensor con supervisión. Revisa abrasión, cortes y compatibilidad del material.","No ancles a árboles jóvenes, ramas muertas, señales ni elementos frágiles.",["Elige un punto de anclaje permitido y estable.","Comprueba cuerda, diámetro y carga admisible del fabricante.","Practica el sistema de tensión en el suelo, sin personas debajo.","Revisa estabilidad y afloja si cambia el viento o la carga."]]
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
    ]},
    {title:"METEOROLOGÍA",ref:"FN-09",image:"https://images.unsplash.com/photo-1534088568595-a066f410bcda?auto=format&fit=crop&w=900&q=70",summary:"Interpretar el pronóstico y reconocer cuándo cambiar el plan.",sections:[
      ["Antes de salir","Consulta fuentes oficiales, avisos por zona y evolución horaria. Revisa lluvia, viento, temperatura, tormentas, nieve y sensación térmica.","Un pronóstico favorable no elimina el riesgo. Cancela o cambia la ruta si las condiciones superan tu experiencia.",["Consulta el aviso oficial de la zona y la franja horaria.","Compara varias variables: viento, lluvia, temperatura y visibilidad.","Define una alternativa corta y una hora límite para regresar.","Vuelve atrás si aparecen señales de tormenta, pérdida de visibilidad o cambios bruscos."]],
      ["Señales en el terreno","Observa nubes de evolución, cambios de viento, truenos, descenso rápido de temperatura y aumento de caudal en barrancos.","Aléjate de crestas, árboles aislados, cauces y zonas expuestas durante tormentas."]
    ]},
    {title:"PLANIFICACIÓN",ref:"FN-10",image:"https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=900&q=70",summary:"Preparar una ruta realista y compartir un plan de salida.",sections:[
      ["Plan de ruta","Adapta distancia y desnivel al miembro menos experimentado. Comprueba horarios, agua, escapes, terreno, permisos y luz disponible.","No dependas de cobertura móvil ni apures el regreso al anochecer.",["Estudia distancia, desnivel y dificultad del recorrido.","Marca puntos de agua fiables, cruces y vías de escape.","Calcula tiempos conservadores e incluye pausas y margen de luz.","Comparte ruta, participantes, hora prevista de regreso y contacto de emergencia."]],
      ["Antes de iniciar la marcha","Comprueba calzado, agua, comida, abrigo, iluminación, batería y botiquín. Revisa que todos conozcan el plan y sepan cuándo dar la vuelta.","Si alguien se encuentra mal o el grupo se retrasa, adapta el objetivo sin presión."]
    ]},
    {title:"EMERGENCIAS",ref:"FN-11",image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=70",summary:"Prevención, comunicación y respuesta inicial ante un incidente.",sections:[
      ["Si alguien necesita ayuda","Prioriza la seguridad del grupo, evita exponerte a un segundo accidente y solicita ayuda cuanto antes. En España, llama al 112 cuando exista una emergencia.","Indica ubicación, qué ha ocurrido, número de personas afectadas y condiciones del entorno. Sigue las instrucciones del operador.",["Detente en un lugar seguro y evalúa peligros inmediatos.","Llama al 112 y facilita coordenadas o referencias claras.","No muevas a una persona con posible lesión grave salvo peligro inmediato.","Abriga, acompaña y vigila a la persona mientras llega ayuda; no le des comida o bebida si está inconsciente."]],
      ["Señal y comunicación","Lleva batería de reserva y un medio de comunicación apropiado a la zona. Acuerda un plan si el grupo se separa.","No abandones a una persona herida para buscar cobertura si puedes comunicarte de forma segura desde allí."]
    ]}
  ];

  function cryptoId(){ return (crypto.randomUUID ? crypto.randomUUID() : Date.now()+"-"+Math.random()); }

  function openDB(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open("vivac-kit-db",2);
      req.onupgradeneeded=()=>{ const d=req.result; if(!d.objectStoreNames.contains("gear"))d.createObjectStore("gear",{keyPath:"id"}); if(!d.objectStoreNames.contains("diary"))d.createObjectStore("diary",{keyPath:"id"}); if(!d.objectStoreNames.contains("settings"))d.createObjectStore("settings",{keyPath:"id"}); };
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
    const savedSettings=await getAll("settings"); if(savedSettings.length)homeSettings={...homeSettings,...savedSettings[0]};
    if(!gear.length){ for(const g of seedGear) await put("gear",g); gear=[...seedGear]; }
    document.querySelector("#itemCategory").innerHTML=CATEGORIES.map(c=>`<option>${c}</option>`).join("");
    bindHomeSettings();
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
    if(view==="home")renderHome(); if(view==="gear")renderGear(); if(view==="guides")renderGuides(); if(view==="map")renderMap(); if(view==="diary")renderDiary();
    app.scrollTo?.(0,0); window.scrollTo({top:0,behavior:"instant"});
  }

  function pct(){ const total=gear.length; return total?Math.round(gear.filter(g=>g.prepared).length/total*100):0; }
  function formatWeight(g){ return g>=1000?(g/1000).toFixed(2)+" kg":g+" g"; }

  function renderHome(){
    const p=pct();
    app.innerHTML=`<section class="hero"><img src="${escapeAttr(homeSettings.image)}" alt="Imagen de portada" onerror="this.style.opacity=.15"><div class="hero-overlay"><div class="section-kicker" style="color:#f1eee4">FIELD NOTES / 01</div><h1>${escapeHTML(homeSettings.title)}</h1><p>${escapeHTML(homeSettings.subtitle)}</p></div></section>
    <div class="hero-edit-row"><span>PORTADA PERSONALIZABLE</span><button class="secondary" id="editHome">Editar portada</button></div>
    <section class="readiness"><div class="readiness-row"><span><small>MOCHILA</small><br><strong>${p}%</strong></span><small>${gear.filter(g=>g.prepared).length} / ${gear.length} preparados</small></div><div class="progress"><span style="width:${p}%"></span></div></section>
    <section class="home-grid">${[["gear","MI MOCHILA","Inventario personal","02"],["guides","GUÍAS DE CAMPO","Técnicas y consulta práctica","03"],["map","MAPA","Cartografía y ubicaciones","04"],["diary","DIARIO DE AVENTURAS","Notas de salida","05"]].map(x=>`<button class="home-card" data-view="${x[0]}"><b>SECCIÓN ${x[3]}</b><strong>${x[1]}</strong><i>${x[2]} →</i></button>`).join("")}</section>
    <p class="data-note">Tus datos se guardan en este dispositivo mediante almacenamiento local. Borrar los datos del navegador puede provocar su pérdida.</p>`;
    document.querySelector("#editHome").onclick=openHomeSettings;
  }
  function bindHomeSettings(){
    document.querySelector("#homeForm").addEventListener("submit",async e=>{
      e.preventDefault();const f=new FormData(e.currentTarget),file=f.get("imageFile");
      homeSettings.title=String(f.get("title")||"").trim()||"Prepara tu próxima salida";
      homeSettings.subtitle=String(f.get("subtitle")||"").trim();
      if(file&&file.size)homeSettings.image=await resizeImage(file);
      await put("settings",homeSettings);document.querySelector("#homeDialog").close();renderHome();
    });
  }
  function openHomeSettings(){
    const f=document.querySelector("#homeForm");f.elements.title.value=homeSettings.title;f.elements.subtitle.value=homeSettings.subtitle;f.elements.imageFile.value="";
    document.querySelector("#homeDialog").showModal();
  }
  function resizeImage(file){
    return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,1400/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",.82));};img.onerror=reject;img.src=reader.result;};reader.onerror=reject;reader.readAsDataURL(file);});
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
  function knotDiagram(name,step){
    const key=name.toLowerCase();
    const diagrams={
      "ocho de tope":[
        '<path d="M12 30 H43 C65 30 65 9 84 9 C104 9 108 31 88 37 L65 48" />',
        '<path d="M12 30 H42 C66 30 67 8 86 9 C106 10 108 31 88 38 L69 48 C57 55 48 46 54 36" />',
        '<path d="M12 30 H42 C66 30 67 8 86 9 C106 10 108 31 88 38 L69 48 C57 55 48 46 54 36 C60 25 72 26 78 35" />',
        '<path d="M12 30 H43 C62 30 66 10 84 10 C101 10 107 29 92 38 C78 47 67 52 59 43 C51 35 58 26 69 27 C80 28 83 39 74 44" />'
      ],
      "as de guía":[
        '<path d="M12 18 H45 C68 18 70 48 49 48 C30 48 29 26 46 26" />',
        '<path d="M12 18 H45 C68 18 70 48 49 48 C30 48 29 26 46 26 L66 26" />',
        '<path d="M12 18 H45 C68 18 70 48 49 48 C30 48 29 26 46 26 L66 26 C82 26 91 17 104 17" />',
        '<path d="M12 18 H45 C68 18 70 48 49 48 C30 48 29 26 46 26 L66 26 C82 26 91 17 104 17 L104 38 C91 38 81 30 66 30" />'
      ],
      "ballestrinque":[
        '<path d="M12 16 H108 M12 48 H108" stroke-dasharray="3 4"/><path d="M18 18 C40 18 42 46 62 46 C83 46 83 18 104 18" />',
        '<path d="M12 16 H108 M12 48 H108" stroke-dasharray="3 4"/><path d="M18 18 C40 18 42 46 62 46 C83 46 83 18 104 18 L104 45" />',
        '<path d="M12 16 H108 M12 48 H108" stroke-dasharray="3 4"/><path d="M18 18 C40 18 42 46 62 46 C83 46 83 18 104 18 C84 18 82 46 62 46" />',
        '<path d="M12 16 H108 M12 48 H108" stroke-dasharray="3 4"/><path d="M18 18 C40 18 42 46 62 46 C83 46 83 18 104 18 M62 46 C82 46 84 18 104 18" />'
      ],
      "nudo llano":[
        '<path d="M12 18 L108 46" /><path d="M12 46 L108 18" stroke="#A18E6B"/>',
        '<path d="M12 18 C42 18 42 46 66 46 L108 46" /><path d="M12 46 L48 46 C70 46 70 18 108 18" stroke="#A18E6B"/>',
        '<path d="M12 18 C42 18 42 46 66 46 L108 46" /><path d="M12 46 L48 46 C70 46 70 18 108 18" stroke="#A18E6B"/><path d="M48 46 C57 36 57 28 48 18" stroke-dasharray="3 3"/>',
        '<path d="M12 18 C40 18 45 34 60 34 C75 34 80 46 108 46" /><path d="M12 46 C40 46 45 30 60 30 C75 30 80 18 108 18" stroke="#A18E6B"/>'
      ]
    };
    const paths=diagrams[key];
    if(!paths) return '<svg viewBox="0 0 120 62" role="img" aria-label="Paso de revisión"><path d="M12 31 H108" stroke="#53664A" stroke-width="6" stroke-linecap="round"/><path d="M25 18 V44 M95 18 V44" stroke="#A18E6B" stroke-width="3"/></svg>';
    const post=key==="ballestrinque"?'<rect x="55" y="5" width="12" height="52" rx="5" fill="#A18E6B" opacity=".38" stroke="#777C6A" stroke-width="1.5"/>':"";
    const p=paths[Math.min(step,paths.length-1)];
    return '<svg viewBox="0 0 120 62" role="img" aria-label="'+name+', paso '+(step+1)+'">'+post+'<g fill="none" stroke="#53664A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'+p+'</g><circle cx="12" cy="30" r="3" fill="#29382C"/><path d="M103 25 L111 30 L103 35" fill="none" stroke="#A18E6B" stroke-width="2"/></svg>';
  }

  function renderGuideDetail(){
    const g=guides[currentGuide];
    app.innerHTML=`<div class="page-heading"><button class="secondary" id="guideBack">← Todas</button><span>${g.ref}</span></div><section class="guide-detail"><img src="${g.image}" alt="" onerror="this.style.visibility='hidden'"><article><div class="section-kicker">${g.ref}</div><h1>${g.title}</h1><p>${g.summary}</p>${g.sections.map(s=>`<section class="guide-topic"><h3>${s[0]}</h3><p>${s[1]}</p>${s[3]?`<div class="step-guide"><h4>Procedimiento paso a paso</h4><ol>${s[3].map(step=>`<li>${step}</li>`).join("")}</ol><div class="rope-sequence" aria-label="Secuencia visual específica del nudo">${s[3].map((step,n)=>`<div class="rope-step"><div class="rope-step-head"><span>${String(n+1).padStart(2,"0")}</span><small>${["INICIO","FORMACIÓN","RECORRIDO","AJUSTE"][Math.min(n,3)]}</small></div>${knotDiagram(s[0],n)}</div>`).join("")}</div><p class="diagram-note">Esquemas propios de cada nudo. La cuerda de trabajo aparece en verde; los extremos o cruces auxiliares, en ocre. Practica primero sin carga.</p></div>`: ""}<div class="warning">${s[2]}</div></section>`).join("")}<p class="data-note">Consulta fuentes locales y normativa vigente antes de salir. Esta guía no sustituye formación ni asesoramiento profesional. Para nudos de carga, escalada o rescate, recibe instrucción presencial cualificada.</p></article></section>`;
    document.querySelector("#guideBack").onclick=()=>{currentGuide=null;renderGuides();};
  }

  function renderMap(){
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 04</div><h1>Mapa</h1></div></div><section class="map-tools"><p>Busca un lugar o introduce coordenadas para situarlo en el mapa. Comprueba siempre el trazado, los accesos y las restricciones sobre el terreno.</p><form id="mapSearch" class="map-search"><label>Buscar lugar<input name="place" placeholder="Ej. Sierra de Grazalema" required></label><button class="primary" type="submit">Buscar en el mapa</button></form><div class="form-row"><label>Latitud<input id="mapLat" type="number" step="any" min="-90" max="90" placeholder="37.0000"></label><label>Longitud<input id="mapLon" type="number" step="any" min="-180" max="180" placeholder="-5.0000"></label></div><button class="secondary full" id="showCoords">Situar coordenadas</button></section><div class="map-frame"><iframe id="mapFrame" title="Mapa de OpenStreetMap" loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=-10%2C35%2C5%2C44.5&layer=mapnik"></iframe></div><p class="map-credit">Cartografía © OpenStreetMap contributors. Requiere conexión a internet; no es navegación GPS ni sustituye un mapa descargado.</p><div class="map-links"><a href="https://www.openstreetmap.org" target="_blank" rel="noopener">Abrir OpenStreetMap</a><a href="https://www.ign.es/web/ign/portal" target="_blank" rel="noopener">Instituto Geográfico Nacional</a></div><div class="warning">Antes de salir, descarga cartografía oficial para uso sin cobertura, lleva batería suficiente y confirma permisos, meteorología y posibles cierres. No dependas del móvil como único medio de orientación.</div>`;
    document.querySelector("#mapSearch").onsubmit=e=>{e.preventDefault();const q=e.currentTarget.elements.place.value.trim();window.open("https://www.openstreetmap.org/search?query="+encodeURIComponent(q),"_blank","noopener");};
    document.querySelector("#showCoords").onclick=()=>{const latText=document.querySelector("#mapLat").value.trim(),lonText=document.querySelector("#mapLon").value.trim(),lat=Number(latText),lon=Number(lonText);if(!latText||!lonText||!Number.isFinite(lat)||!Number.isFinite(lon)||lat < -90||lat>90||lon < -180||lon>180){alert("Introduce una latitud entre -90 y 90 y una longitud entre -180 y 180.");return;}const d=.08,bbox=[lon-d,lat-d,lon+d,lat+d].join("%2C");document.querySelector("#mapFrame").src="https://www.openstreetmap.org/export/embed.html?bbox="+bbox+"&layer=mapnik&marker="+lat+"%2C"+lon;};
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
  function escapeAttr(s){ return escapeHTML(s).replace(/"/g,"&quot;"); }

  document.querySelectorAll("[data-close-dialog]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  init().catch(err=>{app.innerHTML=`<h1>No se pudo abrir el cuaderno</h1><p>${escapeHTML(err.message)}</p>`;});
})();
