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
  let gearSearch = "";
  let diarySearch = "";
  let guideSearch = "";
  let currentGuide = null;
  let prepItems = [];
  let homeSettings = {id:"home",title:"Prepara tu próxima salida",subtitle:"Cuaderno de campo y equipo personal",image:"./assets/field-cover.svg"};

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
    {title:"ORIENTACIÓN",ref:"FN-01",image:"./assets/field-cover.svg",summary:"Brújula, mapa y referencias para mantener el rumbo.",sections:[
      ["Uso básico de la brújula","Mantén la brújula nivelada y alejada de objetos metálicos o electrónicos mientras tomas una referencia. Compara siempre el rumbo con el mapa y una estimación de la distancia.","No sigas una aguja sin confirmar tu posición. Valora el terreno, la visibilidad y posibles alternativas."]
      ,["Lectura de mapas","Identifica curvas de nivel, hidrografía, caminos, puntos altos y elementos artificiales. Antes de salir, prepara hitos claros y puntos de abandono.","Una posición aproximada no sustituye la coordinación local ni las condiciones reales."]
    ]},
    {title:"REFUGIOS",ref:"FN-02",image:"./assets/field-cover.svg",summary:"Elección responsable del lugar de pernocta.",sections:[
      ["Tipos de refugio","Tienda, bivaque o refugio gestionado requieren distintos niveles de preparación. Comprueba horarios, capacidad y normativa antes de contar con un refugio.","No asumas que una zona permite acampada. Verifica las restricciones vigentes."]
      ,["Lugar de pernocta","Busca terreno estable, drenado y protegido sin dañar vegetación. Evita cauces secos, zonas expuestas y árboles inestables.","Respeta distancias, señales y condiciones locales."]
    ]},
    {title:"NUDOS",ref:"FN-03",image:"./assets/field-cover.svg",summary:"Nudos básicos para campamento y organización de cuerdas.",sections:[
      ["Ocho de tope","Nudo de tope para impedir que el extremo pase por una abertura compatible. El chicote dibuja un recorrido en forma de ocho alrededor del firme.","No es un nudo de encordamiento ni un sistema de aseguramiento. No lo uses para detener caídas o sostener personas.",["Forma una gaza cruzando el chicote por delante del firme.","Rodea el firme con el chicote, pasando por detrás.","Introduce el chicote por la primera gaza, desde el lado por el que se ha formado el cruce.","Ajusta poco a poco y comprueba que queda una figura clara de ocho."]],
      ["As de guía","Forma una gaza fija alrededor de un objeto o en el extremo de una cuerda. Es importante vestir el nudo y dejar un chicote suficiente.","Puede aflojarse o volcar si está mal vestido o sometido a cargas variables. No lo uses en escalada, rescate ni para sostener personas.",["Forma una pequeña gaza en el firme, dejando el chicote libre.","Pasa el chicote por la gaza desde abajo hacia arriba.","Lleva el chicote por detrás del firme y rodea ese tramo.","Vuelve a pasar el chicote hacia abajo por la misma gaza y ajusta sujetando la gaza."]],
      ["Ballestrinque","Amarre rápido para fijar provisionalmente una cuerda a un poste. Su comportamiento depende del material, la superficie y la dirección de la carga.","Puede deslizarse o aflojarse; no es un anclaje de seguridad ni debe soportar personas.",["Da una vuelta completa alrededor del poste.","Cruza la cuerda por encima del primer tramo para formar una X.","Da otra vuelta y lleva el chicote por debajo del cruce central.","Ajusta las dos vueltas y comprueba que no se desplaza."]],
      ["Nudo llano","Une dos cabos de diámetro y material similares en usos ligeros, por ejemplo cerrar un paquete. No es apropiado para unir cuerdas de seguridad.","Puede volcarse con materiales o diámetros distintos. No lo uses en escalada, rescate ni cargas críticas.",["Cruza el cabo derecho sobre el izquierdo y pasa por debajo.","Cruza ahora el cabo izquierdo sobre el derecho.","Pasa por debajo en sentido contrario al primer cruce.","Ajusta dejando los dos chicotes paralelos al firme."]],
      ["Tensión y cuidado de cuerdas","Para tensar un toldo ligero, utiliza sistemas comerciales adecuados o aprende un tensor con supervisión. Revisa abrasión, cortes y compatibilidad del material.","No ancles a árboles jóvenes, ramas muertas, señales ni elementos frágiles.",["Elige un punto de anclaje permitido y estable.","Comprueba cuerda, diámetro y carga admisible del fabricante.","Practica el sistema de tensión en el suelo, sin personas debajo.","Revisa estabilidad y afloja si cambia el viento o la carga."]]
      ,["Nudo corredizo (Slip Knot)","Forma una gaza ajustable que se contrae al tirar del firme. En un montaje de tarp puede servir como lazo temporal o como parte de algunas variantes de tensor.","Con carga puede apretarse mucho y resultar difícil de liberar. No lo uses como único anclaje de una lona expuesta a viento fuerte ni para cargas humanas.",["Forma una pequeña gaza con el firme, cruzando el cabo sobre sí mismo.","Toma una sección doblada del cabo (un seno) y pásala por la gaza.","Sujeta el seno que acaba de salir y tira del firme para ajustar el nudo.","Para liberarlo, descarga primero la tensión y tira del chicote libre."]],
      ["Nudo tensor (Taut-Line Hitch)","Tensor deslizante para ajustar la longitud de un viento alrededor de una piqueta o un punto de anclaje.","Necesita estar bien vestido y trabajar con tensión continua. Puede deslizar en cuerdas muy lisas, mojadas o de diámetro inadecuado. No es un anclaje de seguridad.",["Pasa el chicote alrededor de la piqueta y vuelve paralelo al firme.","Haz dos vueltas alrededor del firme por dentro del lazo, avanzando hacia la piqueta.","Haz una tercera vuelta por fuera de las dos primeras.","Pasa el chicote por el lazo exterior, viste las vueltas y ajusta.","Desliza el conjunto con la línea descargada para tensar o aflojar el viento."]],
      ["Vuelta de camionero (Trucker's Hitch)","Sistema de polea improvisada para tensar una línea de cumbrera o un viento largo de tarp. Facilita aplicar tensión moderada.","La ventaja mecánica puede sobrecargar ojales, costuras, árboles o cordinos finos. Tensa progresivamente y nunca lo uses para asegurar cargas de vehículos o personas.",["Fija un extremo de la línea a un anclaje adecuado con un nudo apropiado.","A cierta distancia, forma una gaza intermedia estable con un seno (por ejemplo, una gaza de mariposa alpina bien aprendida).","Pasa el chicote por el segundo anclaje y después por la gaza intermedia.","Tira del chicote para tensar la línea de forma gradual, sin forzar la lona.","Bloquea el chicote con dos medios cotes o un cierre apropiado y comprueba el conjunto."]],
      ["Nudo prusik","Un cordino cerrado alrededor de la línea de cumbrera puede crear un punto de conexión desplazable para colgar accesorios ligeros o posicionar un enganche de tarp.","El agarre depende de diámetros, materiales, humedad y número de vueltas. Aquí se limita a accesorios ligeros: nunca para escalada, rescate, suspensión de personas ni protección contra caídas.",["Utiliza un cordino auxiliar cerrado con un nudo apropiado y compatible con la línea principal.","Pasa el bucle auxiliar alrededor de la línea principal.","Introduce el bucle por dentro de sí mismo para completar una vuelta.","Repite el paso para formar tres vueltas ordenadas, sin cruces.","Carga suavemente y comprueba que agarra; para moverlo, descarga primero el nudo."]],
      ["Nudo de alondra (Lark's Head)","Enganche sencillo para fijar un cordino auxiliar a una anilla, un lazo cosido o un punto de amarre compatible del tarp.","No lo hagas directamente sobre una tela fina ni sobre un borde cortante. No sustituye una unión cosida ni un punto de anclaje certificado.",["Dobla el cordino por la mitad para formar un seno.","Pasa el seno por la anilla o el lazo de anclaje.","Introduce los dos cabos libres por dentro del seno.","Tira de ambos cabos para asentar el enganche y revisa que no roce ni corte el punto de unión."]],
      ["Vuelta de escota (Sheet Bend)","Une dos cordinos para alargar un viento o reparar una línea auxiliar. Puede ser útil cuando los cabos tienen diámetros distintos, solo en usos ligeros.","Deja chicotes suficientes y comprueba que el material no resbala. No es apropiado para unir cuerdas de escalada, rescate o cargas críticas.",["Forma una gaza con el cabo más grueso o rígido.","Pasa el chicote del cabo más fino por la gaza desde abajo.","Rodea por detrás los dos ramales de la gaza.","Pasa el chicote fino por debajo de sí mismo, junto a la entrada.","Ajusta y comprueba que los chicotes quedan del mismo lado del nudo."]],
      ["Nudo Farrimond","Tensor de fricción liberable que puede resultar práctico en vientos de tarp cuando se necesita ajustar y desmontar con rapidez.","La técnica y el comportamiento varían con el diámetro y la construcción de la cuerda. No lo uses en aplicaciones críticas; si no queda claro y estable, utiliza un tensor comercial o un taut-line hitch probado.",["Forma una gaza en la línea y lleva el chicote alrededor del firme.","Realiza vueltas ordenadas con el chicote alrededor del firme y de la gaza, siguiendo una variante demostrada por una fuente visual fiable.","Pasa un seno del chicote por la última vuelta para crear un cierre liberable.","Asienta las vueltas sin cruzarlas y prueba el deslizamiento con poca tensión.","Para desmontar, descarga la línea y tira del seno de liberación."]],
      ["Amarre de piedra (Stone / Pebble Hitch)","Puede crear un punto de amarre temporal en una esquina sin ojal: se envuelve una piedra lisa dentro de un pliegue de lona y se rodea el cuello formado con un cordino.","Solo para situaciones ligeras y sin viento fuerte. Una piedra angular puede rasgar la lona; el cordino puede cortar el tejido. No sustituye un ojal reforzado ni un anclaje diseñado para viento.",["Elige una piedra lisa, redondeada y sin aristas, y comprueba que la lona está en buen estado.","Coloca la piedra en el lado interior de la esquina de la lona.","Envuelve la lona alrededor de la piedra para formar un cuello de tela.","Rodea el cuello con un cordino suave y fija el cabo con un nudo adecuado.","Carga poco a poco y vigila la tela; desmonta si el tejido se deforma o el viento aumenta."]]
    ]},
    {title:"AGUA",ref:"FN-04",image:"./assets/field-cover.svg",summary:"Estimaciones y tratamiento responsable.",sections:[
      ["Necesidades de hidratación","El consumo varía con la persona, el calor, el frío, la carga y el esfuerzo. Lleva una reserva ajustada al recorrido y confirma fuentes fiables.","No uses una cifra fija como garantía de seguridad."]
      ,["Filtrado y desinfección","Filtra partículas y aplica el método de tratamiento recomendado por el fabricante o las autoridades. Inspecciona el equipo antes de salir.","No bebas agua natural sin tratar. Una apariencia clara no demuestra que sea segura."]
    ]},
    {title:"COCINA DE MONTAÑA",ref:"FN-05",image:"./assets/field-cover.svg",summary:"Comidas sencillas y gestión cuidadosa del combustible.",sections:[
      ["Organización","Planifica comidas fáciles de preparar y adapta cantidades a la duración, el esfuerzo y la conservación disponible.","No pruebes alimentos dudosos ni consumes plantas silvestres desconocidas."]
      ,["Combustible y conservación","Transporta combustibles en envases adecuados y lejos de fuentes de calor. Mantén los alimentos en envases cerrados.","No enciendas fuego si está prohibido o existe riesgo de incendio."]
    ]},
    {title:"PRIMEROS AUXILIOS",ref:"FN-06",image:"./assets/field-cover.svg",summary:"Preparación, prevención y respuesta.",sections:[
      ["Botiquín","Incluye elementos para tus necesidades conocidas y una guía básica. Revisa caducidades y registra alergias o medicación relevante.","Adapta el botiquín a la actividad y al tamaño del grupo."]
      ,["Ampollas, frío y calor","Previene rozaduras comprobando calzado y mantén la ropa seca. Ante síntomas graves de frío o calor busca ayuda y aplica recursos profesionales.","Si hay dificultad para respirar, confusión, pérdida de consciencia o empeoramiento rápido, llama al 112."]
    ]},
    {title:"MATERIAL",ref:"FN-07",image:"./assets/field-cover.svg",summary:"Elección y mantenimiento del equipo.",sections:[
      ["Tienda, saco y esterilla","Elige cada pieza según el clima real, el tipo de terreno y tu experiencia. Comprueba peso, ventilación, aislamiento y compatibilidad.","El equipo más ligero no siempre es el más apropiado."]
      ,["Ropa por capas","Combina una capa interior que gestione humedad, una capa aislante y una protección exterior adecuada al pronóstico.","No improvises sustituciones críticas sin comprobar su comportamiento."]
    ]},
    {title:"MÍNIMO IMPACTO",ref:"FN-08",image:"./assets/field-cover.svg",summary:"Reducir el impacto y respetar la naturaleza.",sections:[
      ["Residuos y fauna","Lleva los residuos fuera del entorno, evita ruidos y mantén distancia de animales. Usa senderos establecidos y superficies resistentes.","No alimentes fauna ni recojas especies protegidas."]
      ,["Normativa","Consulta restricciones municipales, de parques y propietarios antes de salir. Las reglas pueden cambiar por temporada, incendio o conservación.","Vivir en el entorno implica adaptarse a sus normas."]
    ]},
    {title:"METEOROLOGÍA",ref:"FN-09",image:"./assets/field-cover.svg",summary:"Interpretar el pronóstico y reconocer cuándo cambiar el plan.",sections:[
      ["Antes de salir","Consulta fuentes oficiales, avisos por zona y evolución horaria. Revisa lluvia, viento, temperatura, tormentas, nieve y sensación térmica.","Un pronóstico favorable no elimina el riesgo. Cancela o cambia la ruta si las condiciones superan tu experiencia.",["Consulta el aviso oficial de la zona y la franja horaria.","Compara varias variables: viento, lluvia, temperatura y visibilidad.","Define una alternativa corta y una hora límite para regresar.","Vuelve atrás si aparecen señales de tormenta, pérdida de visibilidad o cambios bruscos."]],
      ["Señales en el terreno","Observa nubes de evolución, cambios de viento, truenos, descenso rápido de temperatura y aumento de caudal en barrancos.","Aléjate de crestas, árboles aislados, cauces y zonas expuestas durante tormentas."]
    ]},
    {title:"PLANIFICACIÓN",ref:"FN-10",image:"./assets/field-cover.svg",summary:"Preparar una ruta realista y compartir un plan de salida.",sections:[
      ["Plan de ruta","Adapta distancia y desnivel al miembro menos experimentado. Comprueba horarios, agua, escapes, terreno, permisos y luz disponible.","No dependas de cobertura móvil ni apures el regreso al anochecer.",["Estudia distancia, desnivel y dificultad del recorrido.","Marca puntos de agua fiables, cruces y vías de escape.","Calcula tiempos conservadores e incluye pausas y margen de luz.","Comparte ruta, participantes, hora prevista de regreso y contacto de emergencia."]],
      ["Antes de iniciar la marcha","Comprueba calzado, agua, comida, abrigo, iluminación, batería y botiquín. Revisa que todos conozcan el plan y sepan cuándo dar la vuelta.","Si alguien se encuentra mal o el grupo se retrasa, adapta el objetivo sin presión."]
    ]},
    {title:"EMERGENCIAS",ref:"FN-11",image:"./assets/field-cover.svg",summary:"Prevención, comunicación y respuesta inicial ante un incidente.",sections:[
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
    document.querySelector("#emergencyBtn").addEventListener("click",()=>{ alert("Emergencias España: 112\\nEn caso de riesgo, activa la ubicación solo si te pide el servicio de emergencias."); });
    document.querySelector("#buildPlan").addEventListener("click",buildPlan);
    document.querySelector("#plannerForm").addEventListener("change",e=>{if(e.target.name)buildPlan();});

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
      for(const file of photoFiles) photos.push(await compressPhoto(file));
      const entry={id:id||cryptoId(),title:f.get("title").trim(),date:f.get("date"),place:f.get("place").trim(),description:f.get("description").trim(),observations:f.get("observations").trim(),duration:f.get("duration").trim(),distance:Number(f.get("distance"))||0,ascent:Number(f.get("ascent"))||0,gear:f.get("gear").trim(),photos:old?(photoFiles.length?[...(old.photos||[]),...photos]:(old.photos||[])):photos,updatedAt:Date.now()};
      await put("diary",entry); entries=await getAll("diary"); tripDialog.close(); renderView("diary");
    });
  }
  function blobToDataURL(blob){ return new Promise((resolve,reject)=>{ const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(blob); }); }
  async function compressPhoto(file){
    const data=await blobToDataURL(file);
    return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,1800/Math.max(img.width,img.height));const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));canvas.getContext("2d",{alpha:false}).drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL("image/jpeg",.78));};img.onerror=reject;img.src=data;});
  }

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
    const prepared=gear.filter(g=>g.prepared).length;
    const totalWeight=gear.reduce((n,g)=>n+(Number(g.weight)||0)*(Number(g.quantity)||1),0);
    const latest=entries.slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];
    app.innerHTML=`<section class="home-hero">
      <img src="${escapeAttr(homeSettings.image)}" alt="Paisaje de montaña para la portada" onerror="this.style.opacity=.12">
      <div class="home-hero-shade"></div>
      <div class="home-hero-top"><span class="home-live"><i></i> CUADERNO DE CAMPO</span><button class="home-edit" id="editHome" aria-label="Editar portada">Editar</button></div>
      <div class="home-hero-copy"><span class="home-eyebrow">VIVAC KIT / OUTDOOR JOURNAL</span><h1>${escapeHTML(homeSettings.title)}</h1><p>${escapeHTML(homeSettings.subtitle)}</p></div>
    </section>
    <section class="home-overview">
      <div class="home-overview-heading"><div><span class="home-eyebrow dark">TU EQUIPO</span><h2>Todo listo para salir</h2></div><span class="home-date">${new Intl.DateTimeFormat("es-ES",{day:"2-digit",month:"short"}).format(new Date())}</span></div>
      <div class="home-progress-row"><div class="home-progress-number">${p}<small>%</small></div><div class="home-progress-copy"><strong>Equipo preparado</strong><span>${prepared} de ${gear.length} artículos marcados</span></div><button class="home-arrow" data-view="gear" aria-label="Abrir inventario">↗</button></div>
      <div class="home-progress-track"><span style="width:${p}%"></span></div>
      <div class="home-mini-stats"><div><span>PESO INVENTARIO</span><strong>${formatWeight(totalWeight)}</strong></div><div><span>ARTÍCULOS</span><strong>${gear.length}</strong></div><div><span>PREPARADOS</span><strong>${prepared}</strong></div></div>
    </section>
    <section class="home-plan-callout"><div><span class="home-eyebrow dark">ANTES DE SALIR</span><h2>Prepara tu próxima ruta</h2><p>Genera una checklist orientativa según la actividad, duración y época del año.</p></div><div class="home-plan-actions"><button class="primary" id="openPlanner">Preparar salida ↗</button><button class="emergency-shortcut" id="emergencyHome">112 · Emergencias</button></div></section>
    <section class="home-shortcuts"><div class="home-section-heading"><div><span class="home-eyebrow dark">ACCESO RÁPIDO</span><h2>Explora tu kit</h2></div><span class="home-index">01 — 04</span></div>
      <div class="home-feature-grid">
        <button class="home-feature home-feature-inventory" data-view="gear"><span class="home-feature-index">01 / EQUIPO</span><span class="home-feature-icon">↗</span><strong>Inventario</strong><small>Controla tu material y su peso</small></button>
        <button class="home-feature home-feature-guides" data-view="guides"><span class="home-feature-index">02 / CONOCIMIENTO</span><span class="home-feature-icon">↗</span><strong>Guías de campo</strong><small>Aprende técnicas y consulta consejos</small></button>
        <button class="home-feature home-feature-map" data-view="map"><span class="home-feature-index">03 / ORIENTACIÓN</span><span class="home-feature-icon">↗</span><strong>Mapa</strong><small>Localiza lugares y coordenadas</small></button>
        <button class="home-feature home-feature-diary" data-view="diary"><span class="home-feature-index">04 / MEMORIA</span><span class="home-feature-icon">↗</span><strong>Diario</strong><small>Guarda tus salidas y recuerdos</small></button>
      </div>
    </section>
    <section class="home-last-trip"><div><span class="home-eyebrow dark">BITÁCORA</span><h2>${latest?"Tu última aventura":"Empieza tu diario"}</h2><p>${latest?escapeHTML(latest.title)+" · "+formatDate(latest.date):"Registra lugares, fotografías y detalles de tus rutas."}</p></div><button class="secondary" data-view="diary">${latest?"Ver diario":"Crear entrada"} ↗</button></section>
    <section class="backup-panel"><div><span class="home-eyebrow dark">TUS DATOS</span><h2>Cuaderno personal</h2><p>Guarda una copia de inventario, diario, portada y puntos del mapa para trasladarla o recuperarla.</p></div><div class="backup-actions"><button class="secondary" id="exportBackup">Exportar copia</button><label class="secondary backup-import">Importar copia<input id="importBackup" type="file" accept="application/json,.json"></label></div></section>
    <p class="data-note">Los datos se guardan en este dispositivo. Exporta una copia periódicamente: borrar los datos del navegador puede provocar su pérdida. Las fotografías pueden hacer que el archivo de copia sea grande.</p>`;
    document.querySelector("#editHome").onclick=openHomeSettings;
    document.querySelector("#openPlanner").onclick=()=>{document.querySelector("#plannerDialog").showModal();buildPlan();};
    document.querySelector("#emergencyHome").onclick=()=>alert("Emergencias en España: 112. Facilita ubicación, qué ha ocurrido y cuántas personas necesitan ayuda.");
    document.querySelector("#exportBackup").onclick=exportBackup;
    document.querySelector("#importBackup").onchange=importBackup;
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
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 02</div><h1>Inventario</h1></div><button class="primary" id="addGear">+ Añadir</button></div>
      <div class="stats"><div class="stat"><span>Peso total</span><strong>${formatWeight(total)}</strong></div><div class="stat"><span>Preparado</span><strong>${formatWeight(prepared)}</strong></div><div class="stat"><span>Preparación</span><strong>${pct()}%</strong></div></div>
      <label class="search-field">Buscar material<input id="gearSearch" type="search" value="${escapeAttr(gearSearch)}" placeholder="Nombre, categoría o notas"></label>
      <div class="filters">${["Todos",...CATEGORIES].map(c=>`<button class="${gearFilter===c?"active":""}" data-filter="${c}">${c}</button>`).join("")}</div>
      <div class="gear-list">${gear.filter(g=>(gearFilter==="Todos"||g.category===gearFilter)&&(!gearSearch||[g.name,g.category,g.notes].join(" ").toLowerCase().includes(gearSearch.toLowerCase()))).map(g=>`<div class="gear-row"><input type="checkbox" data-prepare="${g.id}" ${g.prepared?"checked":""}><div><h3>${escapeHTML(g.name)}</h3><p>${g.category} · ×${g.quantity} · ${formatWeight(g.weight*g.quantity)}${g.notes?" · "+escapeHTML(g.notes):""}</p></div><div class="gear-actions"><button data-edit="${g.id}" aria-label="Editar">Editar</button><button data-delete="${g.id}" aria-label="Eliminar">×</button></div></div>`).join("")||'<p>No hay objetos que coincidan.</p>'}</div>`;
    document.querySelector("#addGear").onclick=()=>openItem();
    document.querySelector("#gearSearch").oninput=e=>{const pos=e.target.selectionStart;gearSearch=e.target.value;renderGear();const field=document.querySelector("#gearSearch");field.focus();field.setSelectionRange(pos,pos);};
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
    const matches=guides.map((g,i)=>({g,i})).filter(({g})=>!guideSearch||[g.title,g.summary,...g.sections.flat()].join(" ").toLowerCase().includes(guideSearch.toLowerCase()));
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 03</div><h1>Guías de campo</h1></div></div><label class="search-field">Buscar en las guías<input id="guideSearch" type="search" value="${escapeAttr(guideSearch)}" placeholder="Orientación, agua, nudos…"></label><div class="guide-grid">${matches.map(({g,i})=>`<button class="guide-card" data-guide="${i}"><img src="${g.image}" alt="" onerror="this.style.visibility='hidden'"><div><span>${g.ref}</span><h2>${g.title}</h2><p>${g.summary}</p></div></button>`).join("")||'<p>No hay guías que coincidan con la búsqueda.</p>'}</div>`;
    const guideField=document.querySelector("#guideSearch");
    guideField.oninput=e=>{const pos=e.target.selectionStart;guideSearch=e.target.value;renderGuides();const field=document.querySelector("#guideSearch");field.focus();field.setSelectionRange(pos,pos);};
    app.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>{currentGuide=Number(b.dataset.guide);renderGuides();});
  }

  function knotStepArt(name,index,total){
    const n=name.toLowerCase(),step=index+1,markerX=28+(index/Math.max(1,total-1))*140,markerY=92-(index%2)*48;
    const post=n.includes("ballestrinque")||n.includes("tensor")||n.includes("prusik")||n.includes("farrimond");
    const join=n.includes("escota")||n.includes("llano"),loop=n.includes("guía")||n.includes("corredizo")||n.includes("ocho"),stone=n.includes("piedra");
    let rope="";
    if(n.includes("prusik"))rope='<path d="M96 16V108" stroke="#667653" stroke-width="12"/><path d="M34 28 C34 8 68 8 68 28 L68 88 C68 108 34 108 34 88 Z" fill="none" stroke="#a18b68" stroke-width="8"/><path d="M34 42 Q82 28 68 42 M34 60 Q82 46 68 60 M34 78 Q82 64 68 78" fill="none" stroke="#a18b68" stroke-width="7"/>';
    else if(post)rope='<path d="M128 12V108" stroke="#9a927e" stroke-width="18" stroke-linecap="round"/><path d="M18 88 C55 88 55 25 95 25 S150 50 95 55 S38 55 38 88" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/><path d="M20 34 Q92 12 118 34 M20 51 Q92 29 118 51 M20 68 Q92 46 118 68" fill="none" stroke="#a18b68" stroke-width="7"/>';
    else if(join)rope='<path d="M20 35 Q50 8 82 35 L82 90 Q50 116 20 90 Z" fill="none" stroke="#667653" stroke-width="9"/><path d="M175 35 Q125 30 88 48 Q60 65 88 82 Q124 98 175 85" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/>';
    else if(stone)rope='<path d="M20 45 Q95 8 175 45 L160 100 Q95 72 35 100Z" fill="#c6c1b2" stroke="#9b9688" stroke-width="2"/><ellipse cx="96" cy="58" rx="26" ry="19" fill="#b4a58c" stroke="#897a64" stroke-width="2"/><path d="M25 92 Q95 123 168 92" fill="none" stroke="#a18b68" stroke-width="8"/>';
    else if(loop)rope='<path d="M20 80 C20 15 145 15 145 80 C145 110 75 110 75 70 C75 48 110 45 110 70" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/><path d="M110 70 Q145 95 178 45" fill="none" stroke="#667653" stroke-width="8" stroke-linecap="round"/>';
    else rope='<path d="M20 42 Q55 5 90 42 Q125 80 160 42" fill="none" stroke="#667653" stroke-width="9" stroke-linecap="round"/><path d="M20 82 Q55 119 90 82 Q125 45 160 82" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 196 126" role="img" aria-label="Esquema orientativo del paso '+step+' de '+total+'"><rect x="1" y="1" width="194" height="124" fill="#f8f6ef" stroke="#d7d1c2"/>'+rope+'<circle cx="'+markerX+'" cy="'+markerY+'" r="10" fill="#29382c" stroke="#f8f6ef" stroke-width="3"/><text x="'+markerX+'" y="'+(markerY+3)+'" text-anchor="middle" font-size="8" fill="#fff" font-family="monospace">'+step+'</text><text x="12" y="15" font-size="8" fill="#53664a" font-family="monospace">PASO '+String(step).padStart(2,"0")+'</text><text x="184" y="118" text-anchor="end" font-size="7" fill="#777c6a" font-family="monospace">ESQUEMA DIDÁCTICO</text></svg>';
  }
  function renderGuideDetail(){
    const g=guides[currentGuide];
    app.innerHTML='<div class="page-heading"><button class="secondary" id="guideBack">← Todas</button><span>'+g.ref+'</span></div><section class="guide-detail"><img src="'+g.image+'" alt=""><article><div class="section-kicker">'+g.ref+' / GUÍA SIN CONEXIÓN</div><h1>'+g.title+'</h1><p>'+g.summary+'</p>'+g.sections.map(s=>{
      const isKnot=g.title==="NUDOS"&&s[3];
      const steps=s[3]?(isKnot?'<div class="knot-step-grid">'+s[3].map((step,i)=>'<figure class="knot-step"><div class="knot-step-art">'+knotStepArt(s[0],i,s[3].length)+'</div><figcaption><b>'+String(i+1).padStart(2,"0")+'</b><span>'+step+'</span></figcaption></figure>').join("")+'</div>':'<ol>'+s[3].map(step=>'<li>'+step+'</li>').join("")+'</ol>'):"";
      return '<section class="guide-topic"><h3>'+s[0]+'</h3><p>'+s[1]+'</p>'+(s[3]?'<div class="step-guide"><h4>'+(isKnot?'Cómo hacerlo · paso a paso':'Procedimiento')+'</h4>'+steps+'</div>':"")+'<div class="warning">'+s[2]+'</div></section>';
    }).join("")+'<div class="data-note">Contenido y esquemas guardados en la aplicación. Los dibujos son esquemas didácticos simplificados: practica cada técnica sin carga y comprueba el montaje antes de usarlo. No uses estos nudos para escalada, rescate, suspensión de personas ni cargas críticas.</div></article></section>';
    document.querySelector("#guideBack").onclick=()=>{currentGuide=null;renderGuides();};
  }

  function haversine(a,b){const rad=Math.PI/180,dLat=(b.lat-a.lat)*rad,dLon=(b.lon-a.lon)*rad,x=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
  function buildPlan(){
    const form=document.querySelector("#plannerForm");if(!form)return;
    const activity=form.elements.activity.value,days=Number(form.elements.days.value)||1,season=form.elements.season.value,people=Math.max(1,Number(form.elements.people.value)||1);
    const base=[["Mochila","Mochila adecuada"],["Orientación","Mapa topográfico de la zona"],["Orientación","Brújula"],["Agua","Agua suficiente y recipientes"],["Alimentación","Comida y tentempiés"],["Iluminación","Frontal y pilas cargadas"],["Primeros auxilios","Botiquín personal"],["Seguridad","Teléfono cargado y batería auxiliar"],["Ropa","Capa impermeable o cortaviento"]];
    if(activity!=="senderismo")base.push(["Refugio","Tienda o refugio permitido"],["Descanso","Saco de dormir adecuado al mínimo previsto"],["Descanso","Esterilla aislante"],["Cocina","Sistema de cocina permitido"]);
    if(days>1)base.push(["Alimentación","Raciones para cada día y margen"],["Higiene","Bolsa para retirar residuos"],["Ropa","Ropa seca de recambio"]);
    if(days>=3)base.push(["Seguridad","Plan de emergencia y contacto externo"],["Otros","Reparación básica de equipo"]);
    if(season==="frio")base.push(["Ropa","Guantes, gorro y capa térmica"],["Descanso","Aislamiento adecuado para frío"]);
    if(season==="calor")base.push(["Agua","Reserva extra y protección solar"],["Ropa","Gorra y protección solar"]);
    if(season==="lluvia")base.push(["Ropa","Protección impermeable para mochila y ropa"],["Refugio","Comprobar impermeabilidad y drenaje"]);
    const unique=[...new Map(base.map(x=>[x[1],x])).values()];
    const matching=unique.map(x=>{const found=gear.find(g=>g.name.toLowerCase()===x[1].toLowerCase());return {...x,found:found?.name||"",checked:!!found?.prepared};});
    const container=document.querySelector("#plannerResults");
    container.innerHTML='<div class="planner-summary"><strong>'+unique.length+' comprobaciones recomendadas</strong><span>'+days+' día(s) · '+people+' participante(s)</span><p>Lista orientativa: ajusta cantidades, agua y abrigo al recorrido, al pronóstico oficial y a las necesidades del grupo.</p></div><div class="planner-checklist">'+matching.map((x,i)=>'<label class="planner-check"><input type="checkbox" data-plan="'+i+'" '+(x.checked?'checked':'')+'><span><b>'+escapeHTML(x[1])+'</b><small>'+x[0]+(x.found?' · En inventario: '+escapeHTML(x.found):' · Revisar / añadir')+'</small></span></label>').join("")+'</div><button class="primary full" type="button" id="applyPlan">Añadir selección al inventario</button><p class="form-hint">La lista no sustituye una planificación de ruta, revisión meteorológica ni comprobación de normativa.</p>';
    container.querySelector("#applyPlan").onclick=async()=>{
      const selected=[...container.querySelectorAll("[data-plan]:checked")].map(el=>matching[Number(el.dataset.plan)]);
      for(const item of selected){const existing=gear.find(g=>g.name.toLowerCase()===item[1].toLowerCase());if(existing){existing.prepared=true;await put("gear",existing);}else{await put("gear",{id:cryptoId(),name:item[1],category:item[0],quantity:1,weight:0,prepared:true,notes:"Añadido desde la planificación. Completa el peso real."});}}
      gear=await getAll("gear");document.querySelector("#plannerDialog").close();renderView("gear");
    };
  }
  async function exportBackup(){
    const payload={app:"VIVAC KIT",version:1,exportedAt:new Date().toISOString(),gear,entries,settings:await getAll("settings"),map:localStorage.getItem("vivac-kit-map")};
    const blob=new Blob([JSON.stringify(payload)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="vivac-kit-copia-"+new Date().toISOString().slice(0,10)+".json";a.click();URL.revokeObjectURL(url);
  }
  async function importBackup(event){
    const file=event.target.files?.[0];if(!file)return;
    try{const data=JSON.parse(await file.text());if(data.app!=="VIVAC KIT"||!Array.isArray(data.gear)||!Array.isArray(data.entries))throw new Error("El archivo no parece una copia válida de VIVAC KIT.");
      if(!confirm("Importar esta copia sustituirá el inventario, el diario, la portada y los puntos del mapa actuales. ¿Continuar?")){event.target.value="";return;}
      for(const name of ["gear","diary","settings"]){const tx=db.transaction(name,"readwrite");tx.objectStore(name).clear();await new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
      for(const item of data.gear)await put("gear",item);
      for(const entry of data.entries)await put("diary",entry);
      for(const setting of (data.settings||[]))await put("settings",setting);
      if(data.map)localStorage.setItem("vivac-kit-map",data.map);else localStorage.removeItem("vivac-kit-map");
      gear=await getAll("gear");entries=await getAll("diary");const settings=await getAll("settings");if(settings.length)homeSettings={...homeSettings,...settings[0]};renderView("home");alert("Copia restaurada correctamente.");
    }catch(error){alert("No se pudo importar la copia: "+error.message);}finally{event.target.value="";}
  }
  function renderMap(){
    let saved={name:"",route:[],waypoints:[]};
    try{saved=JSON.parse(localStorage.getItem("vivac-kit-map")||"null")||saved;}catch(e){}
    const route=saved.route||[];
    const waypoints=saved.waypoints||[];
    const all=route.concat(waypoints);
    const latitudes=all.map(p=>p.lat),longitudes=all.map(p=>p.lon);
    const minLat=latitudes.length?Math.min.apply(null,latitudes):37,maxLat=latitudes.length?Math.max.apply(null,latitudes):38;
    const minLon=longitudes.length?Math.min.apply(null,longitudes):-6,maxLon=longitudes.length?Math.max.apply(null,longitudes):-5;
    const spanLat=Math.max(.02,maxLat-minLat),spanLon=Math.max(.02,maxLon-minLon);
    const px=lon=>30+(lon-minLon+spanLon*.1)/(spanLon*1.2)*540;
    const py=lat=>330-(lat-minLat+spanLat*.1)/(spanLat*1.2)*290;
    const routeD=route.map((p,i)=>(i?"L":"M")+px(p.lon).toFixed(1)+" "+py(p.lat).toFixed(1)).join(" ");
    const routeKm=route.slice(1).reduce((sum,p,i)=>sum+haversine(route[i],p),0);
    const ascent=route.slice(1).reduce((sum,p,i)=>sum+(Number.isFinite(p.ele)&&Number.isFinite(route[i].ele)?Math.max(0,p.ele-route[i].ele):0),0);
    const descent=route.slice(1).reduce((sum,p,i)=>sum+(Number.isFinite(p.ele)&&Number.isFinite(route[i].ele)?Math.max(0,route[i].ele-p.ele):0),0);
    app.innerHTML="<div class=\"page-heading\"><div><div class=\"section-kicker\">FIELD NOTES / 04</div><h1>Mapa sin conexión</h1></div></div>"+
      "<section class=\"map-tools\"><p>Importa un archivo GPX guardado en tu móvil. La ruta y sus puntos se conservarán en este dispositivo y podrás verlos sin cobertura.</p>"+
      "<label>Importar ruta GPX<input id=\"gpxFile\" type=\"file\" accept=\".gpx,application/gpx+xml,text/xml\"></label>"+
      "<div class=\"form-row\"><label>Latitud<input id=\"mapLat\" type=\"number\" step=\"any\" placeholder=\"37.0000\"></label><label>Longitud<input id=\"mapLon\" type=\"number\" step=\"any\" placeholder=\"-5.0000\"></label></div>"+
      "<div class=\"map-action-row\"><button class=\"secondary\" id=\"locateMe\">Mi posición</button><button class=\"primary\" id=\"saveWaypoint\">Guardar punto</button></div></section>"+
      "<div class=\"offline-map-board\"><div class=\"offline-map-heading\"><span>MAPA LOCAL / GPX</span><span>"+route.length+" PUNTOS</span></div>"+
      "<svg class=\"offline-map-svg\" viewBox=\"0 0 600 360\" role=\"img\" aria-label=\"Trazado GPX almacenado localmente\"><defs><pattern id=\"offlineGrid\" width=\"30\" height=\"30\" patternUnits=\"userSpaceOnUse\"><path d=\"M30 0H0V30\" fill=\"none\" stroke=\"#c9c4b5\" stroke-width=\".8\"/></pattern></defs><rect width=\"600\" height=\"360\" fill=\"#e9e7dc\"/><rect width=\"600\" height=\"360\" fill=\"url(#offlineGrid)\"/>"+
      (routeD?"<path d=\""+routeD+"\" fill=\"none\" stroke=\"#52684a\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>":"<text x=\"300\" y=\"165\" text-anchor=\"middle\" fill=\"#697365\" font-size=\"15\">Importa un GPX para ver tu ruta</text>")+
      waypoints.map(p=>"<g><circle cx=\""+px(p.lon)+"\" cy=\""+py(p.lat)+"\" r=\"8\" fill=\"#a45b3e\" stroke=\"#fff\" stroke-width=\"2\"/><text x=\""+(px(p.lon)+11)+"\" y=\""+(py(p.lat)-10)+"\" fill=\"#29382c\" font-size=\"11\">"+escapeHTML(p.name||"Punto")+"</text></g>").join("")+"</svg>"+
      "<div class=\"map-route-stats\"><div><span>DISTANCIA</span><strong>"+routeKm.toFixed(2)+" km</strong></div><div><span>DESNIVEL +</span><strong>"+Math.round(ascent)+" m</strong></div><div><span>DESNIVEL −</span><strong>"+Math.round(descent)+" m</strong></div></div>"+
      "<p class=\"map-credit\">"+(saved.name?"Ruta: "+escapeHTML(saved.name):"No hay ruta cargada")+" · "+waypoints.length+" puntos guardados</p></div>"+
      "<button class=\"secondary full\" id=\"clearOfflineMap\">Borrar datos del mapa</button>"+
      "<div class=\"warning\">Este visor dibuja tracks y waypoints GPX sobre una cuadrícula, no cartografía topográfica. No muestra caminos, curvas de nivel ni obstáculos. Lleva un mapa topográfico offline fiable y brújula; no dependas solo del teléfono.</div>";
    document.querySelector("#gpxFile").onchange=async e=>{
      const file=e.target.files[0];if(!file)return;
      try{const xml=new DOMParser().parseFromString(await file.text(),"application/xml");if(xml.querySelector("parsererror"))throw new Error("Archivo GPX no válido");
        const nodes=Array.from(xml.querySelectorAll("trkpt,rtept"));const pts=nodes.map(n=>({lat:Number(n.getAttribute("lat")),lon:Number(n.getAttribute("lon")),ele:Number(n.querySelector("ele")?.textContent)})).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
        const wps=Array.from(xml.querySelectorAll("wpt")).map(n=>({lat:Number(n.getAttribute("lat")),lon:Number(n.getAttribute("lon")),name:n.querySelector("name")?.textContent||"Punto"})).filter(p=>Number.isFinite(p.lat)&&Number.isFinite(p.lon));
        if(!pts.length&&!wps.length)throw new Error("No se encontraron puntos GPX");
        localStorage.setItem("vivac-kit-map",JSON.stringify({name:file.name,route:pts,waypoints:wps}));renderMap();
      }catch(err){alert("No se pudo importar el GPX: "+err.message);}
    };
    document.querySelector("#locateMe").onclick=()=>{if(!navigator.geolocation){alert("Geolocalización no disponible");return;}navigator.geolocation.getCurrentPosition(p=>{document.querySelector("#mapLat").value=p.coords.latitude.toFixed(6);document.querySelector("#mapLon").value=p.coords.longitude.toFixed(6);},()=>alert("No se pudo obtener la posición GPS"),{enableHighAccuracy:true,timeout:12000,maximumAge:60000});};
    document.querySelector("#saveWaypoint").onclick=()=>{const lat=Number(document.querySelector("#mapLat").value),lon=Number(document.querySelector("#mapLon").value);if(!Number.isFinite(lat)||!Number.isFinite(lon)||lat < -90||lat>90||lon < -180||lon>180){alert("Introduce coordenadas válidas");return;}saved.waypoints.push({lat:lat,lon:lon,name:"Punto "+(saved.waypoints.length+1)});localStorage.setItem("vivac-kit-map",JSON.stringify(saved));renderMap();};
    document.querySelector("#clearOfflineMap").onclick=()=>{if(confirm("¿Borrar la ruta y los puntos guardados?")){localStorage.removeItem("vivac-kit-map");renderMap();}};
  }
  function renderDiary(){
    entries.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    const totalKm=entries.reduce((n,e)=>n+(Number(e.distance)||0),0),totalAscent=entries.reduce((n,e)=>n+(Number(e.ascent)||0),0);
    app.innerHTML=`<div class="page-heading"><div><div class="section-kicker">FIELD NOTES / 05</div><h1>Diario de aventuras</h1></div><button class="primary" id="addTrip">+ Nueva</button></div>
      <div class="stats"><div class="stat"><span>Salidas</span><strong>${entries.length}</strong></div><div class="stat"><span>Distancia</span><strong>${totalKm.toFixed(1)} km</strong></div><div class="stat"><span>Desnivel +</span><strong>${Math.round(totalAscent)} m</strong></div></div>
      <label class="search-field">Buscar aventuras<input id="diarySearch" type="search" value="${escapeAttr(diarySearch)}" placeholder="Título, lugar o descripción"></label>
      <div class="diary-list">${entries.filter(e=>!diarySearch||[e.title,e.place,e.description].join(" ").toLowerCase().includes(diarySearch.toLowerCase())).map(e=>`<button class="diary-card" data-entry="${e.id}">${e.photos?.[0]?`<img src="${e.photos[0]}" alt="">`:`<div class="diary-placeholder">${(e.place||e.title||"VK").slice(0,2).toUpperCase()}</div>`}<div><span>${formatDate(e.date)} · ${escapeHTML(e.duration||"Sin duración")}</span><h2>${escapeHTML(e.title)}</h2><p>${escapeHTML(e.description||e.observations||"Sin descripción")}</p></div></button>`).join("")||'<p>Aún no hay aventuras registradas.</p>'}</div>`;
    document.querySelector("#addTrip").onclick=()=>openTrip();
    document.querySelector("#diarySearch").oninput=e=>{const pos=e.target.selectionStart;diarySearch=e.target.value;renderDiary();const field=document.querySelector("#diarySearch");field.focus();field.setSelectionRange(pos,pos);};
    app.querySelectorAll("[data-entry]").forEach(b=>b.onclick=()=>openEntryDetail(entries.find(e=>e.id===b.dataset.entry)));
  }

  function openTrip(entry){
    const f=document.querySelector("#tripForm"); f.reset(); f.elements.id.value=entry?.id||""; f.elements.title.value=entry?.title||""; f.elements.date.value=entry?.date||new Date().toISOString().slice(0,10); f.elements.place.value=entry?.place||""; f.elements.duration.value=entry?.duration||""; f.elements.distance.value=entry?.distance||""; f.elements.ascent.value=entry?.ascent||""; f.elements.description.value=entry?.description||""; f.elements.observations.value=entry?.observations||""; f.elements.gear.value=entry?.gear||"";
    document.querySelector("#tripDialogTitle").textContent=entry?"Editar aventura":"Nueva aventura"; tripDialog.showModal();
  }
  function openEntryDetail(e){
    detailDialog.innerHTML="";
    detailDialog.innerHTML=`<div class="dialog-header" style="margin:0;padding:10px 16px"><h2>${escapeHTML(e.title)}</h2><button type="button" class="icon-btn" data-close-detail>×</button></div><article style="padding:16px"><small>${formatDate(e.date)} · ${escapeHTML(e.place||"Lugar no indicado")}</small><h3>Descripción</h3><p>${escapeHTML(e.description||"Sin descripción")}</p><h3>Observaciones</h3><p>${escapeHTML(e.observations||"Sin observaciones")}</p><h3>Duración y material</h3><p>${escapeHTML(e.duration||"Sin duración")} · ${Number(e.distance)||0} km · +${Number(e.ascent)||0} m<br>${escapeHTML(e.gear||"Sin material indicado")}</p>${e.photos?.length?`<div class="detail-photo-grid">${e.photos.map(p=>`<img src="${p}" alt="Fotografía de la aventura">`).join("")}</div>`:""}<div style="display:flex;gap:8px"><button class="secondary" id="editEntry">Editar</button><button class="primary" id="deleteEntry">Eliminar</button></div></article>`;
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
