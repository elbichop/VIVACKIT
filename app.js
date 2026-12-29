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
  let selectedAdventureGearId = null;
  let currentAdventureId = null;
  let gearSearch = "";
  let diarySearch = "";
  let guideSearch = "";
  let currentGuide = null;
  let prepItems = [];
  let homeCountdownTimer = null;
  let homeSettings = {id:"home",title:"VIVAC KIT",subtitle:"EXPLORA • PLANIFICA • DISFRUTA",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85"};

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
    {title:"ORIENTACIÓN",ref:"FN-01",image:"https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=85",summary:"Brújula, mapa y referencias para mantener el rumbo.",sections:[
      ["Uso básico de la brújula","Mantén la brújula nivelada y alejada de objetos metálicos o electrónicos mientras tomas una referencia. Compara siempre el rumbo con el mapa y una estimación de la distancia.","No sigas una aguja sin confirmar tu posición. Valora el terreno, la visibilidad y posibles alternativas."]
      ,["Lectura de mapas","Identifica curvas de nivel, hidrografía, caminos, puntos altos y elementos artificiales. Antes de salir, prepara hitos claros y puntos de abandono.","Una posición aproximada no sustituye la coordinación local ni las condiciones reales."]
    ]},
    {title:"REFUGIOS",ref:"FN-02",image:"https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=1100&q=85",summary:"Elección responsable del lugar de pernocta.",sections:[
      ["Tipos de refugio","Tienda, bivaque o refugio gestionado requieren distintos niveles de preparación. Comprueba horarios, capacidad y normativa antes de contar con un refugio.","No asumas que una zona permite acampada. Verifica las restricciones vigentes."]
      ,["Lugar de pernocta","Busca terreno estable, drenado y protegido sin dañar vegetación. Evita cauces secos, zonas expuestas y árboles inestables.","Respeta distancias, señales y condiciones locales."]
    ]},
    {title:"NUDOS",ref:"FN-03",image:"https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1100&q=85",summary:"Nudos básicos para campamento y organización de cuerdas.",sections:[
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
    {title:"AGUA",ref:"FN-04",image:"https://images.unsplash.com/photo-1437482078695-73f5ca6c96e2?auto=format&fit=crop&w=1100&q=85",summary:"Estimaciones y tratamiento responsable.",sections:[
      ["Necesidades de hidratación","El consumo varía con la persona, el calor, el frío, la carga y el esfuerzo. Lleva una reserva ajustada al recorrido y confirma fuentes fiables.","No uses una cifra fija como garantía de seguridad."]
      ,["Filtrado y desinfección","Filtra partículas y aplica el método de tratamiento recomendado por el fabricante o las autoridades. Inspecciona el equipo antes de salir.","No bebas agua natural sin tratar. Una apariencia clara no demuestra que sea segura."]
    ]},
    {title:"COCINA DE MONTAÑA",ref:"FN-05",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1100&q=85",summary:"Comidas sencillas y gestión cuidadosa del combustible.",sections:[
      ["Organización","Planifica comidas fáciles de preparar y adapta cantidades a la duración, el esfuerzo y la conservación disponible.","No pruebes alimentos dudosos ni consumes plantas silvestres desconocidas."]
      ,["Combustible y conservación","Transporta combustibles en envases adecuados y lejos de fuentes de calor. Mantén los alimentos en envases cerrados.","No enciendas fuego si está prohibido o existe riesgo de incendio."]
    ]},
    {title:"PRIMEROS AUXILIOS",ref:"FN-06",image:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1100&q=85",summary:"Preparación, prevención y respuesta.",sections:[
      ["Botiquín","Incluye elementos para tus necesidades conocidas y una guía básica. Revisa caducidades y registra alergias o medicación relevante.","Adapta el botiquín a la actividad y al tamaño del grupo."]
      ,["Ampollas, frío y calor","Previene rozaduras comprobando calzado y mantén la ropa seca. Ante síntomas graves de frío o calor busca ayuda y aplica recursos profesionales.","Si hay dificultad para respirar, confusión, pérdida de consciencia o empeoramiento rápido, llama al 112."]
    ]},
    {title:"MATERIAL",ref:"FN-07",image:"https://images.unsplash.com/photo-1500534623283-312aade485b7?auto=format&fit=crop&w=1100&q=85",summary:"Elección y mantenimiento del equipo.",sections:[
      ["Tienda, saco y esterilla","Elige cada pieza según el clima real, el tipo de terreno y tu experiencia. Comprueba peso, ventilación, aislamiento y compatibilidad.","El equipo más ligero no siempre es el más apropiado."]
      ,["Ropa por capas","Combina una capa interior que gestione humedad, una capa aislante y una protección exterior adecuada al pronóstico.","No improvises sustituciones críticas sin comprobar su comportamiento."]
    ]},
    {title:"MÍNIMO IMPACTO",ref:"FN-08",image:"https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1100&q=85",summary:"Reducir el impacto y respetar la naturaleza.",sections:[
      ["Residuos y fauna","Lleva los residuos fuera del entorno, evita ruidos y mantén distancia de animales. Usa senderos establecidos y superficies resistentes.","No alimentes fauna ni recojas especies protegidas."]
      ,["Normativa","Consulta restricciones municipales, de parques y propietarios antes de salir. Las reglas pueden cambiar por temporada, incendio o conservación.","Vivir en el entorno implica adaptarse a sus normas."]
    ]},
    {title:"METEOROLOGÍA",ref:"FN-09",image:"https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1100&q=85",summary:"Interpretar el pronóstico y reconocer cuándo cambiar el plan.",sections:[
      ["Antes de salir","Consulta fuentes oficiales, avisos por zona y evolución horaria. Revisa lluvia, viento, temperatura, tormentas, nieve y sensación térmica.","Un pronóstico favorable no elimina el riesgo. Cancela o cambia la ruta si las condiciones superan tu experiencia.",["Consulta el aviso oficial de la zona y la franja horaria.","Compara varias variables: viento, lluvia, temperatura y visibilidad.","Define una alternativa corta y una hora límite para regresar.","Vuelve atrás si aparecen señales de tormenta, pérdida de visibilidad o cambios bruscos."]],
      ["Señales en el terreno","Observa nubes de evolución, cambios de viento, truenos, descenso rápido de temperatura y aumento de caudal en barrancos.","Aléjate de crestas, árboles aislados, cauces y zonas expuestas durante tormentas."]
    ]},
    {title:"PLANIFICACIÓN",ref:"FN-10",image:"https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1100&q=85",summary:"Preparar una ruta realista y compartir un plan de salida.",sections:[
      ["Plan de ruta","Adapta distancia y desnivel al miembro menos experimentado. Comprueba horarios, agua, escapes, terreno, permisos y luz disponible.","No dependas de cobertura móvil ni apures el regreso al anochecer.",["Estudia distancia, desnivel y dificultad del recorrido.","Marca puntos de agua fiables, cruces y vías de escape.","Calcula tiempos conservadores e incluye pausas y margen de luz.","Comparte ruta, participantes, hora prevista de regreso y contacto de emergencia."]],
      ["Antes de iniciar la marcha","Comprueba calzado, agua, comida, abrigo, iluminación, batería y botiquín. Revisa que todos conozcan el plan y sepan cuándo dar la vuelta.","Si alguien se encuentra mal o el grupo se retrasa, adapta el objetivo sin presión."]
    ]},
    {title:"EMERGENCIAS",ref:"FN-11",image:"https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=1100&q=85",summary:"Prevención, comunicación y respuesta inicial ante un incidente.",sections:[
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
    const savedSettings=await getAll("settings"); if(savedSettings.length){homeSettings={...homeSettings,...savedSettings[0]};let changed=false;if(homeSettings.title==="Prepara tu próxima salida"){homeSettings.title="VIVAC KIT";changed=true;}if(homeSettings.image==="./assets/field-cover.svg"){homeSettings.image="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=85";changed=true;}if(homeSettings.subtitle==="Cuaderno de campo y equipo personal"){homeSettings.subtitle="EXPLORA • PLANIFICA • DISFRUTA";changed=true;}if(changed)await put("settings",homeSettings);}
    if(!gear.length){ for(const g of seedGear) await put("gear",g); gear=[...seedGear]; }
    document.querySelector("#itemCategory").innerHTML=CATEGORIES.map(c=>`<option>${c}</option>`).join("");
    bindHomeSettings();
    bind();
    renderView("home");
    if("serviceWorker" in navigator) navigator.serviceWorker.register("./service-worker.js",{updateViaCache:"none"}).then(reg=>reg.update()).catch(()=>{});
  }

  function bind(){
    document.addEventListener("click",e=>{
      const nav=e.target.closest("[data-view]");
      if(nav){ renderView(nav.dataset.view); return; }
      if(e.target.matches("[data-close-dialog]")) e.target.closest("dialog").close();
    });
    document.querySelectorAll(".bottom-nav button").forEach(b=>b.addEventListener("click",()=>renderView(b.dataset.view)));
    document.querySelector("#emergencyBtn").addEventListener("click",()=>{ alert("Emergencias España: 112\\nEn caso de riesgo, activa la ubicación solo si te pide el servicio de emergencias."); });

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
      const entry={id:id||cryptoId(),title:f.get("title").trim(),date:f.get("date"),place:f.get("place").trim(),description:f.get("description").trim(),observations:f.get("observations").trim(),duration:f.get("duration").trim(),distance:Number(f.get("distance"))||0,ascent:Number(f.get("ascent"))||0,gear:f.get("gear").trim(),gearIds:Array.isArray(old?.gearIds)?old.gearIds:[],preparedGearIds:Array.isArray(old?.preparedGearIds)?old.preparedGearIds:[],photos:old?(photoFiles.length?[...(old.photos||[]),...photos]:(old.photos||[])):photos,updatedAt:Date.now()};
      await put("diary",entry); entries=await getAll("diary"); tripDialog.close(); currentAdventureId=entry.id; renderView("diary");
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
    if(homeCountdownTimer){clearInterval(homeCountdownTimer);homeCountdownTimer=null;}
    if(view==="home")renderHome(); if(view==="gear")renderGear(); if(view==="guides")renderGuides(); if(view==="map")renderMap(); if(view==="diary"){if(currentAdventureId)renderAdventureDetail();else renderDiary();}
    app.scrollTo?.(0,0); window.scrollTo({top:0,behavior:"instant"});
  }

  function pct(){ const total=gear.length; return total?Math.round(gear.filter(g=>g.prepared).length/total*100):0; }
  function formatWeight(g){ return g>=1000?(g/1000).toFixed(2)+" kg":g+" g"; }

  function renderHome(){
    if(homeCountdownTimer){clearInterval(homeCountdownTimer);homeCountdownTimer=null;}
    const latest=entries.filter(e=>e.date).slice().sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];
    const today=new Date();today.setHours(0,0,0,0);
    const upcoming=entries.filter(e=>e.date&&new Date(e.date+"T00:00:00")>=today).sort((a,b)=>(a.date||"").localeCompare(b.date||""))[0];
    const featured=upcoming||latest;
    const isUpcoming=!!upcoming;
    const equipmentAdventure=upcoming||latest;
    const adventureGear=equipmentAdventure&&Array.isArray(equipmentAdventure.gearIds)?gear.filter(g=>equipmentAdventure.gearIds.includes(g.id)):[];
    const adventurePrepared=adventureGear.filter(g=>(equipmentAdventure?.preparedGearIds||[]).includes(g.id)).length;
    const adventureProgress=adventureGear.length?Math.round(adventurePrepared/adventureGear.length*100):0;
    const adventureWeight=adventureGear.reduce((n,g)=>n+(Number(g.weight)||0)*(Number(g.quantity)||0),0);
    const brandTitle=homeSettings.title==="VIVAC KIT"?"VIVAC <em>KIT</em>":escapeHTML(homeSettings.title);
    const lastDate=featured?formatDate(featured.date):"Sin registros";
    const distance=featured&&Number(featured.distance)>0?Number(featured.distance).toLocaleString("es-ES",{maximumFractionDigits:1})+" km":"—";
    const ascent=featured&&Number(featured.ascent)>0?Math.round(Number(featured.ascent)).toLocaleString("es-ES")+" m":"—";
    const countdownTarget=upcoming?new Date(upcoming.date+"T00:00:00").getTime():0;
    app.innerHTML = `<section class="home-screen home-reference"><section class="home-hero"><img src="${escapeAttr(homeSettings.image)}" alt="Cumbres de montaña entre bosques"><div class="home-hero-shade"></div><div class="home-hero-top"><div class="home-brand-lockup"><svg class="home-mountain-mark" viewBox="0 0 150 82" aria-hidden="true"><path d="M5 70 48 14l16 22 13-16 68 50-37-23-14 12-18-20-15 19-16-13z" fill="none" stroke="currentColor" stroke-width="5"/><path d="m31 70 18-25 12 14 15-22 15 18 11-13 22 28" fill="none" stroke="currentColor" stroke-width="4"/></svg><div class="home-brand-name">${brandTitle}</div><div class="home-tagline">${escapeHTML(homeSettings.subtitle)}</div></div><button class="home-edit" id="editHome" aria-label="Ajustes de portada" title="Ajustes de portada"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 0 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 0 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 0 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3h-.2a1.8 1.8 0 0 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 0 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 0 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 0 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 0 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></svg></button></div></section>
    <section class="home-dashboard">
      <section class="home-dashboard-card home-kit-status">
        <div class="home-dashboard-label"><span>01 / EQUIPO</span><b>ESTADO DE PREPARACIÓN</b></div>
        <div class="home-kit-progress-row"><strong>${adventureProgress}<small>%</small></strong><div class="home-kit-progress"><i style="width:${adventureProgress}%"></i></div></div>
        <div class="home-kit-stats"><div><strong>${adventureGear.length}</strong><span>ASIGNADOS</span></div><div><strong>${formatWeight(adventureWeight)}</strong><span>PESO AVENTURA</span></div><div><strong>${adventurePrepared}/${adventureGear.length}</strong><span>PREPARADOS</span></div></div>
        <p class="home-kit-adventure-note">${equipmentAdventure?`Equipo de: ${escapeHTML(equipmentAdventure.title||equipmentAdventure.place||"tu aventura")}`:"Crea una aventura para asignar y preparar su equipo."}</p>
      </section>
      <section class="home-dashboard-card home-last-outing">
        <div class="home-dashboard-label"><span>02 / AVENTURA</span><b>${isUpcoming?"PRÓXIMA SALIDA":featured?"ÚLTIMA AVENTURA":"PLAN DE MONTAÑA"}</b></div>
        ${featured?(isUpcoming?`<div class="home-outing-content"><div class="home-outing-main"><span class="home-outing-date">${lastDate}</span><h2>${escapeHTML(featured.title||featured.place||"Nueva aventura")}</h2><p>${escapeHTML(featured.place||"Lugar por definir")}</p></div><div class="home-countdown" data-countdown-target="${countdownTarget}"><div><strong data-countdown-days style="color:#fff!important">00</strong><span>DÍAS</span></div><div><strong data-countdown-hours style="color:#fff!important">00</strong><span>HORAS</span></div><div><strong data-countdown-minutes style="color:#fff!important">00</strong><span>MINUTOS</span></div></div><div class="home-outing-metrics"><div><strong>${distance}</strong><span>DISTANCIA</span></div><div><strong>${ascent}</strong><span>DESNIVEL +</span></div></div></div>`:`<div class="home-outing-content"><div class="home-outing-main"><span class="home-outing-date">${lastDate}</span><h2>${escapeHTML(featured.title||featured.place||"Aventura de montaña")}</h2><p>${escapeHTML(featured.place||"Lugar no indicado")}</p></div><div class="home-outing-metrics"><div><strong>${distance}</strong><span>DISTANCIA</span></div><div><strong>${ascent}</strong><span>DESNIVEL +</span></div></div></div>`):'<div class="home-outing-empty"><strong>Tu próxima aventura empieza aquí</strong><p>Crea una aventura y su cuenta atrás aparecerá automáticamente en Inicio.</p></div>'}
        <button class="home-adventure-link" id="openAdventures">${featured?"VER AVENTURAS":"CREAR NUEVA AVENTURA"} </button>
      </section>
    </section>
    </section>`;
    document.querySelector("#editHome").onclick=openHomeSettings;
    document.querySelector("#openAdventures").onclick=()=>renderView("diary");
    if(upcoming){updateHomeCountdown();homeCountdownTimer=setInterval(updateHomeCountdown,60000);}
  }
  function updateHomeCountdown(){
    const counter=document.querySelector(".home-countdown");if(!counter)return;
    const target=Number(counter.dataset.countdownTarget),now=Date.now(),remaining=Math.max(0,target-now);
    const days=Math.floor(remaining/86400000),hours=Math.floor((remaining%86400000)/3600000),minutes=Math.floor((remaining%3600000)/60000);
    const pad=n=>String(n).padStart(2,"0");
    counter.querySelector("[data-countdown-days]").textContent=pad(days);
    counter.querySelector("[data-countdown-hours]").textContent=pad(hours);
    counter.querySelector("[data-countdown-minutes]").textContent=pad(minutes);
    const label=counter.closest(".home-last-outing")?.querySelector(".home-dashboard-label b");
    if(label&&remaining===0)label.textContent="¡HOY COMIENZA!";
  }

  function bindHomeSettings(){
    document.querySelector("#homeForm").addEventListener("submit",async e=>{
      e.preventDefault();const f=new FormData(e.currentTarget),file=f.get("imageFile");
      homeSettings.title=String(f.get("title")||"").trim()||"VIVAC KIT";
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
    const total=gear.reduce((n,g)=>n+(Number(g.weight)||0)*(Number(g.quantity)||0),0),ready=gear.filter(g=>g.prepared).length;
    const groups=[
      {label:"Refugio",categories:["Refugio"],image:"https://images.unsplash.com/photo-1478131143081-80f7f84ca84d?auto=format&fit=crop&w=700&q=80"},
      {label:"Mochila",categories:["Mochila","Descanso"],image:"https://images.unsplash.com/photo-1622260614153-03223fb72052?auto=format&fit=crop&w=700&q=80"},
      {label:"Cocina",categories:["Cocina","Alimentación"],image:"https://images.unsplash.com/photo-1475483768296-6163e08872a1?auto=format&fit=crop&w=700&q=80"},
      {label:"Vestimenta",categories:["Ropa","Higiene"],image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80"},
      {label:"Orientación",categories:["Orientación","Iluminación"],image:"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=700&q=80"},
      {label:"Seguridad",categories:["Seguridad","Primeros auxilios","Agua","Otros"],image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=700&q=80"}
    ];
    const active=groups.find(g=>g.label===gearFilter),groupItems=active?gear.filter(g=>active.categories.includes(g.category)):[];
    const visible=gear.filter(g=>(!active||active.categories.includes(g.category))&&(!gearSearch||[g.name,g.category,g.notes].join(" ").toLowerCase().includes(gearSearch.toLowerCase())));
    const weight=list=>formatWeight(list.reduce((n,g)=>n+(Number(g.weight)||0)*(Number(g.quantity)||0),0));
    const pctReady=gear.length?Math.round(ready/gear.length*100):0;
    const trip=entries.find(e=>e.id===selectedAdventureGearId);
    const ids=Array.isArray(trip?.gearIds)?trip.gearIds:[];
    const doneIds=Array.isArray(trip?.preparedGearIds)?trip.preparedGearIds:[];
    const assigned=gear.filter(g=>ids.includes(g.id)),done=assigned.filter(g=>doneIds.includes(g.id)).length;
    const pct=assigned.length?Math.round(done/assigned.length*100):0;
    const cards=entries.slice().sort((x,y)=>(x.date||"").localeCompare(y.date||"")).map(e=>{
      const list=gear.filter(g=>(e.gearIds||[]).includes(g.id)),readyCount=list.filter(g=>(e.preparedGearIds||[]).includes(g.id)).length;
      return '<button class="gear-adventure-card" data-adventure-gear="'+escapeAttr(e.id)+'"><span class="gear-adventure-card-main"><small>'+formatDate(e.date)+' · AVENTURA</small><strong>'+escapeHTML(e.title||e.place||"Aventura de montaña")+'</strong><span>'+escapeHTML(e.place||"Lugar por definir")+'</span></span><span class="gear-adventure-card-stats"><b>'+list.length+' <i>art.</i></b><b>'+weight(list)+'</b><small>'+readyCount+'/'+list.length+' preparados</small></span></button>';
    }).join("");
    app.innerHTML=`<section class="screen-shell gear-screen gear-mobile">
      <header class="gear-hero"><img src="https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1100&q=85" alt="" aria-hidden="true"><div class="gear-hero-shade"></div><div class="gear-hero-copy"><span>EQUIPO</span><h1>Inventario</h1><p>Todo tu material, bajo control.</p></div></header>
      <section class="gear-status"><div class="gear-status-heading"><strong>EQUIPO GENERAL</strong><span>${pctReady}% LISTO</span></div><div class="gear-progress"><i style="width:${pctReady}%"></i></div><div class="gear-stats"><div><strong>${gear.length}</strong><span>Artículos</span></div><div><strong>${formatWeight(total)}</strong><span>Peso total</span></div><div><strong>${ready}/${gear.length}</strong><span>Preparados</span></div></div></section>
      ${!active&&!trip?`<section class="gear-adventures"><div class="gear-adventures-heading"><div><span>PLANIFICACIÓN</span><h2>Equipo por aventura</h2></div><small>${entries.length} SALIDAS</small></div><p class="gear-adventures-intro">Asigna artículos de tu inventario general a cada salida. El peso y la preparación se calculan por separado.</p>${cards||'<div class="gear-adventures-empty">Todavía no tienes aventuras. Cuando crees una, podrás preparar aquí su equipo.</div>'}</section>`:''}
      ${trip?`
        <div class="gear-adventure-detail-head"><div><span>EQUIPO ASIGNADO / AVENTURA</span><div class="gear-title-row"><button class="gear-back gear-title-back" id="gearAdventureBack" aria-label="Volver al inventario"><span class="back-icon" aria-hidden="true">‹</span></button><h2>${escapeHTML(trip.title||trip.place||"Aventura")}</h2></div><p>${formatDate(trip.date)} · ${escapeHTML(trip.place||"Lugar por definir")}</p></div></div>
        <section class="gear-adventure-summary"><div><strong>${assigned.length}</strong><span>ARTÍCULOS</span></div><div><strong>${weight(assigned)}</strong><span>PESO ASIGNADO</span></div><div><strong>${done}/${assigned.length}</strong><span>PREPARADOS</span></div><div class="gear-adventure-summary-progress"><b>${pct}%</b><i><span style="width:${pct}%"></span></i></div></section>
        <section class="gear-assignment-list"><div class="gear-list-heading"><strong>SELECCIONA EL MATERIAL</strong><span>${gear.length} disponibles</span></div><p class="gear-assignment-hint">Marca lo que llevarás. Después podrás marcar su preparación solo para esta aventura.</p><div class="gear-list">${gear.map(g=>{const on=ids.includes(g.id),prepared=doneIds.includes(g.id);return `<article class="gear-assignment-row ${on?'is-assigned':''} ${prepared?'is-prepared':''}"><label class="gear-assignment-check"><input type="checkbox" data-trip-state="${escapeAttr(g.id)}" ${prepared?'checked':''} ${on&&!prepared?'data-indeterminate="true"':''} aria-label="${on?(prepared?'Quitar material de la aventura':'Marcar como preparado'):'Incluir material en la aventura'}" title="${on?(prepared?'Preparado · pulsa para quitar':'Incluido · pulsa para marcar preparado'):'No incluido · pulsa para añadir'}"><span></span></label><div class="gear-item-copy"><h3>${escapeHTML(g.name)}</h3><p>${escapeHTML(g.category)} · ${g.quantity} ${g.quantity===1?'unidad':'unidades'}</p><small>${formatWeight((Number(g.weight)||0)*(Number(g.quantity)||0))}</small></div><span class="gear-assignment-state">${prepared?'PREPARADO':on?'PENDIENTE':'NO INCLUIDO'}</span></article>`;}).join('')||'<p class="gear-empty">Añade artículos al inventario general para asignarlos a esta aventura.</p>'}</div></section>
      `:active?`
        <div class="gear-detail-top"><div><span>INVENTARIO / CATEGORÍA</span><div class="gear-title-row"><button class="gear-back gear-title-back" id="gearBack" aria-label="Volver al inventario"><span class="back-icon" aria-hidden="true">‹</span></button><h2>${escapeHTML(active.label)}</h2></div><p>${groupItems.length} artículos · ${weight(groupItems)}</p></div></div>
        <section class="gear-tools"><label class="gear-search"><span aria-hidden="true">⌕</span><input id="gearSearch" type="search" value="${escapeAttr(gearSearch)}" placeholder="Buscar material..." aria-label="Buscar material"></label><button class="gear-reset-filter" id="clearGearFilter" aria-label="Limpiar búsqueda">×</button></section>
        <section class="gear-items-section"><div class="gear-list-heading"><strong>MATERIAL</strong><span>${visible.length} elementos</span></div><div class="gear-list">${visible.map(g=>`<article class="gear-row"><label class="gear-check" aria-label="Marcar ${escapeAttr(g.name)} como preparado"><input type="checkbox" data-prepare="${g.id}" ${g.prepared?"checked":""}><span></span></label><div class="gear-item-copy"><h3>${escapeHTML(g.name)}</h3><p>${escapeHTML(g.category)} · ${g.quantity} ${g.quantity===1?"unidad":"unidades"}</p><small>${formatWeight(g.weight*g.quantity)}</small>${g.notes?`<small class="gear-note">${escapeHTML(g.notes)}</small>`:""}</div><div class="gear-actions"><button data-edit="${g.id}" aria-label="Editar ${escapeAttr(g.name)}">Editar</button><button data-delete="${g.id}" aria-label="Eliminar ${escapeAttr(g.name)}">×</button></div></article>`).join("")||'<p class="gear-empty">No hay material en esta categoría o que coincida con la búsqueda.</p>'}</div><button class="gear-add-category" id="addGear">＋ <span>Añadir equipo</span></button></section>
      `: `
        <div class="gear-category-title"><div><span>ORGANIZACIÓN DEL EQUIPO</span><h2>Categorías</h2></div><small>Selecciona un grupo para ver su material</small></div>
        <section class="gear-category-grid" aria-label="Categorías de equipo">${groups.map(g=>{const list=gear.filter(x=>g.categories.includes(x.category));return `<button class="gear-category-tile" data-category="${g.label}" style="--tile-image:url('${g.image}')"><span>${g.label}</span><small>${list.length} artículos · ${weight(list)}</small></button>`}).join("")}</section>
      `}
      </section>`;
    const addGearButton=document.querySelector("#addGear");
    if(addGearButton)addGearButton.onclick=()=>openItem(null,active?.categories[0]||CATEGORIES[0]);
    const search=document.querySelector("#gearSearch");
    if(search)search.oninput=e=>{const pos=e.target.selectionStart;gearSearch=e.target.value;renderGear();const field=document.querySelector("#gearSearch");field.focus();field.setSelectionRange(pos,pos);};
    app.querySelectorAll("[data-category]").forEach(b=>b.onclick=()=>{gearFilter=b.dataset.category;gearSearch="";selectedAdventureGearId=null;renderGear();});
    const back=document.querySelector("#gearBack");if(back)back.onclick=()=>{gearFilter="Todos";gearSearch="";renderGear();};
    const tripBack=document.querySelector("#gearAdventureBack");if(tripBack)tripBack.onclick=()=>{selectedAdventureGearId=null;renderGear();};
    app.querySelectorAll("[data-adventure-gear]").forEach(b=>b.onclick=()=>{selectedAdventureGearId=b.dataset.adventureGear;gearFilter="Todos";gearSearch="";renderGear();});
    app.querySelectorAll("[data-trip-state]").forEach(c=>{c.indeterminate=c.dataset.indeterminate==="true";c.onclick=async ev=>{ev.preventDefault();const e=entries.find(x=>x.id===selectedAdventureGearId);if(!e)return;const id=c.dataset.tripState,x=Array.isArray(e.gearIds)?[...e.gearIds]:[],p=Array.isArray(e.preparedGearIds)?[...e.preparedGearIds]:[],on=x.includes(id),prepared=p.includes(id);if(!on){x.push(id);}else if(!prepared){if(!p.includes(id))p.push(id);}else{x.splice(x.indexOf(id),1);const j=p.indexOf(id);if(j>=0)p.splice(j,1);}e.gearIds=x;e.preparedGearIds=p;await put("diary",e);entries=await getAll("diary");renderGear();};});
    app.querySelectorAll("[data-prepare]").forEach(c=>c.onchange=async()=>{const g=gear.find(x=>x.id===c.dataset.prepare);g.prepared=c.checked;await put("gear",g);gear=await getAll("gear");renderGear();});
    app.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openItem(gear.find(g=>g.id===b.dataset.edit)));
    app.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(confirm("¿Eliminar este objeto?")){await remove("gear",b.dataset.delete);gear=await getAll("gear");renderGear();}});
  }

  function openItem(item,defaultCategory){
    const f=document.querySelector("#itemForm");
    f.reset(); f.elements.id.value=item?.id||""; f.elements.name.value=item?.name||""; f.elements.category.value=item?.category||defaultCategory||CATEGORIES[0]; f.elements.quantity.value=item?.quantity||1; f.elements.weight.value=item?.weight||0; f.elements.notes.value=item?.notes||"";
    document.querySelector("#itemDialogTitle").textContent=item?"Editar material":"Añadir material"; itemDialog.showModal();
  }

  function renderGuides(){
    if(currentGuide!==null){renderGuideDetail();return;}
    const matches=guides.map((g,i)=>({g,i})).filter(({g})=>!guideSearch||[g.title,g.summary,...g.sections.flat()].join(" ").toLowerCase().includes(guideSearch.toLowerCase()));
    app.innerHTML=`<section class="screen-shell guides-screen guide-library">
      <header class="guide-hero"><img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85" alt="" aria-hidden="true"><div class="guide-hero-shade"></div><div class="guide-hero-copy"><span>MANUAL DE CAMPO</span><h1>Guías de campo</h1><p>Conocimiento práctico para moverte con criterio en montaña.</p></div></header>
      <section class="guide-overview"><div><span>MANUAL DE CAMPO</span><strong>${String(matches.length).padStart(2,"0")}</strong><small>GUÍAS DISPONIBLES</small></div><p>Consulta técnicas, preparación y seguridad antes y durante cada salida.</p></section>
      <section class="guide-library-content"><label class="guide-search"><span>⌕</span><input id="guideSearch" type="search" value="${escapeAttr(guideSearch)}" placeholder="Buscar orientación, agua, nudos..." aria-label="Buscar en las guías"></label>
      <div class="guide-library-heading"><div><span>BIBLIOTECA</span><h2>Explora por tema</h2></div><small>${matches.length} DOCUMENTOS</small></div>
      <div class="guide-grid">${matches.map(({g,i})=>`<button class="guide-card" data-guide="${i}"><div class="guide-card-image"><img src="${g.image}" alt="" onerror="this.style.visibility='hidden'"><span>${g.ref}</span></div><div class="guide-card-copy"><h2>${g.title}</h2><p>${g.summary}</p><small>CONSULTAR GUÍA</small></div></button>`).join("")||'<p class="guide-empty">No hay guías que coincidan con la búsqueda.</p>'}</div></section></section>`;
    const field=document.querySelector("#guideSearch");
    field.oninput=e=>{const pos=e.target.selectionStart;guideSearch=e.target.value;renderGuides();const input=document.querySelector("#guideSearch");input.focus();input.setSelectionRange(pos,pos);};
    app.querySelectorAll("[data-guide]").forEach(b=>b.onclick=()=>{currentGuide=Number(b.dataset.guide);renderGuides();});
  }

  function knotStepArt(name,index,total){
    const n=name.toLowerCase(),step=index+1,markerX=28+(index/Math.max(1,total-1))*140,markerY=92-(index%2)*48;
    const post=n.includes("ballestrinque")||n.includes("tensor")||n.includes("prusik")||n.includes("farrimond");
    const join=n.includes("escota")||n.includes("llano"),loop=n.includes("guía")||n.includes("corredizo")||n.includes("ocho"),stone=n.includes("piedra");
    let rope="";
    if(n.includes("prusik"))rope='<path d="M96 16V108" stroke="#fc4c02" stroke-width="12"/><path d="M34 28 C34 8 68 8 68 28 L68 88 C68 108 34 108 34 88 Z" fill="none" stroke="#d0b58a" stroke-width="8"/><path d="M34 42 Q82 28 68 42 M34 60 Q82 46 68 60 M34 78 Q82 64 68 78" fill="none" stroke="#a18b68" stroke-width="7"/>';
    else if(post)rope='<path d="M128 12V108" stroke="#9b9b91" stroke-width="18" stroke-linecap="round"/><path d="M18 88 C55 88 55 25 95 25 S150 50 95 55 S38 55 38 88" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/><path d="M20 34 Q92 12 118 34 M20 51 Q92 29 118 51 M20 68 Q92 46 118 68" fill="none" stroke="#a18b68" stroke-width="7"/>';
    else if(join)rope='<path d="M20 35 Q50 8 82 35 L82 90 Q50 116 20 90 Z" fill="none" stroke="#fc4c02" stroke-width="9"/><path d="M175 35 Q125 30 88 48 Q60 65 88 82 Q124 98 175 85" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/>';
    else if(stone)rope='<path d="M20 45 Q95 8 175 45 L160 100 Q95 72 35 100Z" fill="#777d76" stroke="#777d76" stroke-width="2"/><ellipse cx="96" cy="58" rx="26" ry="19" fill="#b5a58b" stroke="#897a64" stroke-width="2"/><path d="M25 92 Q95 123 168 92" fill="none" stroke="#a18b68" stroke-width="8"/>';
    else if(loop)rope='<path d="M20 80 C20 15 145 15 145 80 C145 110 75 110 75 70 C75 48 110 45 110 70" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/><path d="M110 70 Q145 95 178 45" fill="none" stroke="#fc4c02" stroke-width="8" stroke-linecap="round"/>';
    else rope='<path d="M20 42 Q55 5 90 42 Q125 80 160 42" fill="none" stroke="#fc4c02" stroke-width="9" stroke-linecap="round"/><path d="M20 82 Q55 119 90 82 Q125 45 160 82" fill="none" stroke="#a18b68" stroke-width="9" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 196 126" role="img" aria-label="Esquema orientativo del paso '+step+' de '+total+'"><rect x="1" y="1" width="194" height="124" rx="5" fill="#171d19" stroke="#354139"/>'+rope+'<circle cx="'+markerX+'" cy="'+markerY+'" r="10" fill="#a93608" stroke="#f8f6ef" stroke-width="3"/><text x="'+markerX+'" y="'+(markerY+3)+'" text-anchor="middle" font-size="8" fill="#fff" font-family="monospace">'+step+'</text><text x="12" y="15" font-size="8" fill="#fc4c02" font-family="monospace">PASO '+String(step).padStart(2,"0")+'</text><text x="184" y="118" text-anchor="end" font-size="7" fill="#9aa49a" font-family="monospace">ESQUEMA DIDÁCTICO</text></svg>';
  }
  function renderGuideDetail(){
    const g=guides[currentGuide],isKnots=g.title==="NUDOS";
    const topics=g.sections.map((section,i)=>{
      const id="guide-topic-"+i,steps=section[3]||[];
      const stepMarkup=steps.length?(isKnots
        ?'<div class="knot-step-grid">'+steps.map((step,j)=>'<figure class="knot-step"><div class="knot-step-art">'+knotStepArt(section[0],j,steps.length)+'</div><figcaption><b>'+String(j+1).padStart(2,"0")+'</b><span>'+step+'</span></figcaption></figure>').join("")+'</div>'
        :'<ol>'+steps.map(step=>'<li>'+step+'</li>').join("")+'</ol>'):"";
      return '<section class="guide-topic '+(isKnots?'knot-guide-card':'')+'" id="'+id+'">'+
        '<div class="guide-topic-index">'+(isKnots?'TÉCNICA ':'APARTADO ')+String(i+1).padStart(2,"0")+' / '+String(g.sections.length).padStart(2,"0")+'</div>'+
        '<h2>'+section[0]+'</h2>'+
        (isKnots?'<div class="knot-purpose-label">PARA QUÉ SIRVE</div>':"")+
        '<p>'+section[1]+'</p>'+
        (steps.length?'<div class="step-guide"><h3>'+(isKnots?'CÓMO HACERLO · PASO A PASO':'PROCEDIMIENTO')+'</h3>'+stepMarkup+'</div>':"")+
        '<div class="warning"><b>'+(isKnots?'SEGURIDAD Y LIMITACIONES':'IMPORTANTE')+'</b>'+section[2]+'</div>'+
        '</section>';
    }).join("");
    const contents=g.sections.map((section,i)=>'<a class="guide-content-link" href="#guide-topic-'+i+'"><b>'+String(i+1).padStart(2,"0")+'</b><span>'+section[0]+'</span><i aria-hidden="true">›</i></a>').join("");
    app.innerHTML='<section class="screen-shell guide-detail-screen guide-reading-screen '+(isKnots?'knot-manual-screen':'')+'">'+
      '<header class="guide-reading-header"><span class="guide-reading-ref">'+g.ref+' <i>/ MANUAL DE CAMPO</i></span></header>'+
      '<section class="guide-detail-hero"><img src="'+g.image+'" alt="" aria-hidden="true"><div class="guide-detail-hero-shade"></div><div class="guide-detail-hero-copy"><span>VIVAC KIT · '+g.ref+'</span><strong>'+g.title+'</strong><small>GUÍA DE CAMPO</small></div></section>'+
      '<section class="guide-reading-intro"><span class="guide-reading-kicker">'+(isKnots?'CABUYERÍA · TÉCNICAS DE CAMPO':'NOTAS DE CAMPO')+'</span>'+
      '<div class="guide-title-row"><button class="guide-back-link guide-title-back" id="guideBack" aria-label="Volver a las guías"><span class="back-icon" aria-hidden="true">‹</span></button><h1>'+g.title+'</h1></div>'+
      '<p>'+g.summary+'</p><div class="guide-reading-meta"><span>'+String(g.sections.length).padStart(2,"0")+' '+(isKnots?'NUDOS Y TÉCNICAS':'APARTADOS')+'</span><span>LECTURA SIN CONEXIÓN</span></div></section>'+
      '<section class="guide-content-index"><div class="guide-content-index-head"><span>ÍNDICE DE CONTENIDOS</span><b>'+String(g.sections.length).padStart(2,"0")+'</b></div>'+contents+'</section>'+
      (isKnots?'<div class="knot-manual-note"><span>ANTES DE PRACTICAR</span><p>Utiliza una cuerda de práctica y comprueba cada montaje sin carga. Estas fichas son didácticas y no sustituyen formación presencial.</p></div>':"")+
      '<article class="guide-reading-content">'+topics+
      '<div class="data-note">'+(isKnots?'Los esquemas son orientativos y simplificados. No utilices estos nudos para escalada, rescate, suspensión de personas ni protección contra caídas.':'Contenido y explicaciones guardados en la aplicación para su consulta sin conexión.')+'</div></article></section>';
    document.querySelector("#guideBack").onclick=()=>{currentGuide=null;renderGuides();};
  }

  function haversine(a,b){const rad=Math.PI/180,dLat=(b.lat-a.lat)*rad,dLon=(b.lon-a.lon)*rad,x=Math.sin(dLat/2)**2+Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin(dLon/2)**2;return 6371*2*Math.atan2(Math.sqrt(x),Math.sqrt(1-x));}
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
    app.innerHTML='<section class="screen-shell map-screen map-field-screen">'+
      '<header class="map-hero"><img src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85" alt="" aria-hidden="true"><div class="map-hero-shade"></div><div class="map-hero-copy"><span>NAVEGACIÓN</span><h1>Mapa de campo</h1><p>Tu track y tus referencias, disponibles en este dispositivo.</p></div></header>'+
      '<section class="map-visual-panel"><div class="map-visual-top"><span><i></i> VISOR LOCAL / GPX</span><span>'+route.length+' PUNTOS DE TRACK</span></div>'+
      '<div class="map-visual-canvas"><svg class="offline-map-svg" viewBox="0 0 600 360" role="img" aria-label="Visor de track GPX sobre cuadrícula local"><defs><pattern id="offlineGrid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#424942" stroke-width=".8"/></pattern><pattern id="offlineGridMinor" width="150" height="150" patternUnits="userSpaceOnUse"><path d="M150 0H0V150" fill="none" stroke="#596257" stroke-width="1.2"/></pattern></defs><rect width="600" height="360" fill="#141916"/><rect width="600" height="360" fill="url(#offlineGrid)"/><rect width="600" height="360" fill="url(#offlineGridMinor)"/>'+
      (routeD?'<path d="'+routeD+'" fill="none" stroke="#fc4c02" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="'+px(route[0].lon)+'" cy="'+py(route[0].lat)+'" r="7" fill="#f3f2ec" stroke="#fc4c02" stroke-width="3"/><circle cx="'+px(route[route.length-1].lon)+'" cy="'+py(route[route.length-1].lat)+'" r="8" fill="#fc4c02" stroke="#f3f2ec" stroke-width="2"/>':'<g fill="#a5aea3" text-anchor="middle"><text x="300" y="165" font-size="15" letter-spacing="2">SIN TRACK CARGADO</text><text x="300" y="190" font-size="10">IMPORTA UN ARCHIVO GPX PARA EMPEZAR</text></g>')+
      waypoints.map(p=>'<g><circle cx="'+px(p.lon)+'" cy="'+py(p.lat)+'" r="8" fill="#fc4c02" stroke="#f3f2ec" stroke-width="2"/><text x="'+(px(p.lon)+12)+'" y="'+(py(p.lat)-10)+'" fill="#f3f2ec" font-size="11">'+escapeHTML(p.name||"Punto")+'</text></g>').join("")+'</svg></div>'+
      '<div class="map-route-stats"><div><span>DISTANCIA</span><strong>'+routeKm.toFixed(2)+' <small>km</small></strong></div><div><span>DESNIVEL +</span><strong>'+Math.round(ascent)+' <small>m</small></strong></div><div><span>DESNIVEL −</span><strong>'+Math.round(descent)+' <small>m</small></strong></div></div>'+
      '<div class="map-visual-foot"><span>'+(saved.name?'RUTA / '+escapeHTML(saved.name):'ESPERANDO ARCHIVO GPX')+'</span><span>'+waypoints.length+' WAYPOINTS</span></div></section>'+
      '<section class="map-control-panel"><div class="map-panel-heading"><span>HERRAMIENTAS DE CAMPO</span><small>IMPORTAR · POSICIÓN · MARCAR</small></div>'+
      '<div class="map-tool-grid"><label class="map-import-control"><span class="map-tool-symbol">＋</span><span><b>Importar ruta GPX</b><small>Selecciona un archivo guardado en tu móvil</small></span><input id="gpxFile" type="file" accept=".gpx,application/gpx+xml,text/xml"></label>'+
      '<button class="map-location-control" id="locateMe"><span class="map-tool-symbol">◎</span><span><b>Mi posición</b><small>Obtener coordenadas GPS</small></span></button></div>'+
      '<div class="map-coordinate-row"><label>LATITUD<input id="mapLat" type="number" step="any" placeholder="37.0000"></label><label>LONGITUD<input id="mapLon" type="number" step="any" placeholder="-5.0000"></label><button class="primary" id="saveWaypoint">Guardar punto</button></div>'+
      '<button class="map-clear-control" id="clearOfflineMap">Borrar datos del mapa</button></section>'+
      '<p class="map-safety-note"><b>IMPORTANTE</b> Este visor muestra tracks y waypoints GPX sobre una cuadrícula; no incluye cartografía, caminos, curvas de nivel ni obstáculos. Lleva un mapa topográfico offline fiable y brújula. No dependas solo del teléfono.</p></section>';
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
    if(homeCountdownTimer){clearInterval(homeCountdownTimer);homeCountdownTimer=null;}
    entries.sort((a,b)=>(b.date||"").localeCompare(a.date||""));
    const today=new Date();today.setHours(0,0,0,0);
    const upcoming=entries.filter(e=>e.date&&new Date(e.date+"T00:00:00")>=today).sort((a,b)=>(a.date||"").localeCompare(b.date||""))[0];
    const latest=entries.filter(e=>e.date&&new Date(e.date+"T00:00:00")<today).sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0];
    const featured=upcoming||latest;
    const totalKm=entries.reduce((n,e)=>n+(Number(e.distance)||0),0),totalAscent=entries.reduce((n,e)=>n+(Number(e.ascent)||0),0);
    const featuredGear=featured&&Array.isArray(featured.gearIds)?gear.filter(g=>featured.gearIds.includes(g.id)):gear;
    const prepared=featured&&Array.isArray(featured.gearIds)?featuredGear.filter(g=>(featured.preparedGearIds||[]).includes(g.id)).length:gear.filter(g=>g.prepared).length;
    const progress=featuredGear.length?Math.round(prepared/featuredGear.length*100):0;
    const cover=featured?.photos?.[0]||"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85";
    const filtered=entries.filter(e=>e.id!==featured?.id&&(!diarySearch||[e.title,e.place,e.description].join(" ").toLowerCase().includes(diarySearch.toLowerCase())));
    app.innerHTML=`<section class="screen-shell adventure-screen">
      <header class="adventure-hero"><img src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1400&q=85" alt="" aria-hidden="true"><div class="adventure-hero-shade"></div><div class="adventure-hero-copy"><span>05 — PLANIFICACIÓN</span><h1>Aventura</h1><p>Prepara tu próxima salida. Guarda el camino recorrido.</p></div></header>
      ${featured?`<section class="adventure-feature">
        <img src="${escapeAttr(cover)}" alt="Paisaje de montaña de la aventura">
        <div class="adventure-feature-shade"></div>
        <div class="adventure-feature-copy"><span class="adventure-kicker">${upcoming?"TU PRÓXIMA SALIDA":"ÚLTIMA AVENTURA"}</span><h2>${escapeHTML(featured.title||featured.place||"Aventura de montaña")}</h2><p>${escapeHTML(featured.place||"Destino por definir")} <i>·</i> ${formatDate(featured.date)}${featured.duration?" · "+escapeHTML(featured.duration):""}</p>
        ${upcoming?`<div class="adventure-countdown" data-countdown-target="${new Date(upcoming.date+"T00:00:00").getTime()}"><div><strong data-countdown-days>00</strong><span>DÍAS</span></div><div><strong data-countdown-hours>00</strong><span>HORAS</span></div><div><strong data-countdown-minutes>00</strong><span>MINUTOS</span></div></div><span class="adventure-status">EN PREPARACIÓN</span>`:`<span class="adventure-status">AVENTURA REGISTRADA</span>`}
        <button class="adventure-feature-action" data-featured-entry="${featured.id}">VER AVENTURA</button></div>
      </section>`:`<section class="adventure-empty-feature"><span class="adventure-kicker">TU PRÓXIMA EXPEDICIÓN</span><h2>La montaña te espera.</h2><p>Crea una aventura para empezar a preparar tu próxima salida.</p><button class="primary" id="addTripHero">+ Nueva aventura</button></section>`}
      <section class="adventure-preparation"><div class="adventure-section-label"><span>01 / PREPARACIÓN</span><b>ESTADO DEL EQUIPO</b></div><div class="adventure-prep-top"><strong>${progress}<small>%</small></strong><div><b>${prepared} de ${featuredGear.length} artículos preparados</b><span>Consulta Inventario para asignar y preparar el material de esta salida.</span></div></div><div class="adventure-progress"><i style="width:${progress}%"></i></div><div class="adventure-stats"><div><span>AVENTURAS</span><strong>${entries.length}</strong></div><div><span>DISTANCIA TOTAL</span><strong>${totalKm.toFixed(1)} <small>km</small></strong></div><div><span>DESNIVEL +</span><strong>${Math.round(totalAscent)} <small>m</small></strong></div></div></section>
      <section class="adventure-create-row"><div><span class="adventure-kicker">PLANIFICA EL SIGUIENTE PASO</span><h2>¿A dónde vamos?</h2><p>Una ruta nueva empieza con un plan.</p></div><button class="primary" id="addTrip">+ Nueva aventura</button></section>
      <section class="adventure-history"><div class="adventure-section-label"><span>02 / ARCHIVO</span><b>AVENTURAS ANTERIORES</b></div><label class="search-field">Buscar en tus aventuras<input id="diarySearch" type="search" value="${escapeAttr(diarySearch)}" placeholder="Título, lugar o descripción"></label><div class="adventure-history-list">${filtered.map(e=>`<button class="adventure-history-card" data-entry="${e.id}">${e.photos?.[0]?`<img src="${e.photos[0]}" alt="">`:`<div class="adventure-history-placeholder">VK</div>`}<span class="adventure-history-copy"><small>${formatDate(e.date)} · ${escapeHTML(e.duration||"AVENTURA")}</small><strong>${escapeHTML(e.title||"Aventura de montaña")}</strong><span>${escapeHTML(e.place||"Lugar no indicado")}</span><i>${Number(e.distance)>0?Number(e.distance).toLocaleString("es-ES")+" km":"—"} <b>·</b> +${Number(e.ascent)||0} m</i></span></button>`).join("")||`<div class="adventure-history-empty">${entries.length?"No hay otras aventuras en el archivo.":"Tus aventuras aparecerán aquí cuando las vayas guardando."}</div>`}</div></section>
    </section>`;
    document.querySelector("#addTrip").onclick=()=>openTrip();
    const heroAdd=document.querySelector("#addTripHero");if(heroAdd)heroAdd.onclick=()=>openTrip();
    const featuredButton=app.querySelector("[data-featured-entry]");if(featuredButton)featuredButton.onclick=()=>openEntryDetail(entries.find(e=>e.id===featuredButton.dataset.featuredEntry));
    document.querySelector("#diarySearch").oninput=e=>{const pos=e.target.selectionStart;diarySearch=e.target.value;renderDiary();const field=document.querySelector("#diarySearch");field.focus();field.setSelectionRange(pos,pos);};
    app.querySelectorAll("[data-entry]").forEach(b=>b.onclick=()=>openEntryDetail(entries.find(e=>e.id===b.dataset.entry)));
    if(upcoming){updateAdventureCountdown();homeCountdownTimer=setInterval(updateAdventureCountdown,60000);}
  }
  function updateAdventureCountdown(){
    const counter=document.querySelector(".adventure-countdown");if(!counter)return;
    const target=Number(counter.dataset.countdownTarget),remaining=Math.max(0,target-Date.now());
    const pad=n=>String(n).padStart(2,"0");
    counter.querySelector("[data-countdown-days]").textContent=pad(Math.floor(remaining/86400000));
    counter.querySelector("[data-countdown-hours]").textContent=pad(Math.floor((remaining%86400000)/3600000));
    counter.querySelector("[data-countdown-minutes]").textContent=pad(Math.floor((remaining%3600000)/60000));
    if(remaining===0){const status=counter.parentElement.querySelector(".adventure-status");if(status)status.textContent="¡HOY COMIENZA!";}
  }

  function openTrip(entry){
    const f=document.querySelector("#tripForm"); f.reset(); f.elements.id.value=entry?.id||""; f.elements.title.value=entry?.title||""; const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+1);const localTomorrow=[tomorrow.getFullYear(),String(tomorrow.getMonth()+1).padStart(2,"0"),String(tomorrow.getDate()).padStart(2,"0")].join("-"); f.elements.date.value=entry?.date||localTomorrow; f.elements.place.value=entry?.place||""; f.elements.duration.value=entry?.duration||""; f.elements.distance.value=entry?.distance||""; f.elements.ascent.value=entry?.ascent||""; f.elements.description.value=entry?.description||""; f.elements.observations.value=entry?.observations||""; f.elements.gear.value=entry?.gear||"";
    document.querySelector("#tripDialogTitle").textContent=entry?"Editar aventura":"Nueva aventura";
    const dateLabel=f.elements.date.closest("label");if(dateLabel)dateLabel.firstChild.textContent="Fecha de inicio"; tripDialog.showModal();
  }
  function openEntryDetail(e){
    if(!e)return;
    currentAdventureId=e.id;
    renderAdventureDetail();
    app.scrollTo?.(0,0);
    window.scrollTo({top:0,behavior:"instant"});
  }
  function renderAdventureDetail(){
    const e=entries.find(x=>x.id===currentAdventureId);
    if(!e){currentAdventureId=null;renderDiary();return;}
    const assignedIds=Array.isArray(e.gearIds)?e.gearIds:[];
    const preparedIds=Array.isArray(e.preparedGearIds)?e.preparedGearIds:[];
    const assigned=gear.filter(g=>assignedIds.includes(g.id));
    const prepared=assigned.filter(g=>preparedIds.includes(g.id)).length;
    const progress=assigned.length?Math.round(prepared/assigned.length*100):0;
    const weight=assigned.reduce((n,g)=>n+(Number(g.weight)||0)*(Number(g.quantity)||0),0);
    const today=new Date();today.setHours(0,0,0,0);
    const isUpcoming=!!(e.date&&new Date(e.date+"T00:00:00")>=today);
    const cover=e.photos?.[0]||"https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85";
    const photos=(e.photos||[]).map((p,i)=>`<img src="${escapeAttr(p)}" alt="Fotografía ${i+1} de la aventura" loading="lazy">`).join("");
    app.innerHTML=`<section class="screen-shell adventure-detail-screen">
      <header class="adventure-detail-hero">
        <img src="${escapeAttr(cover)}" alt="Paisaje de la aventura">
        <div class="adventure-detail-hero-shade"></div>
        <div class="adventure-detail-hero-top"><span>FICHA DE SALIDA</span></div>
        <div class="adventure-detail-hero-copy"><span class="adventure-kicker">${isUpcoming?"PRÓXIMA SALIDA":"AVENTURA REGISTRADA"}</span><div class="adventure-title-row"><button class="adventure-detail-back adventure-title-back" id="backToAdventures" aria-label="Volver a Aventura"><span class="back-icon" aria-hidden="true">‹</span></button><h1>${escapeHTML(e.title||e.place||"Aventura de montaña")}</h1></div><p>${escapeHTML(e.place||"Destino por definir")} <i>·</i> ${formatDate(e.date)}</p></div>
      </header>
      <section class="adventure-detail-content">
        <section class="adventure-detail-prep">
          <div class="adventure-section-label"><span>01 / EQUIPO</span><b>ESTADO DE PREPARACIÓN</b></div>
          <div class="adventure-detail-progress-top"><strong>${progress}<small>%</small></strong><div><b>${prepared} de ${assigned.length} artículos preparados</b><span>El material se gestiona de forma independiente para esta aventura.</span></div></div>
          <div class="adventure-progress"><i style="width:${progress}%"></i></div>
          <div class="adventure-detail-metrics"><div><strong>${assigned.length}</strong><span>ARTÍCULOS</span></div><div><strong>${formatWeight(weight)}</strong><span>PESO ASIGNADO</span></div><div><strong>${prepared}/${assigned.length}</strong><span>PREPARADOS</span></div></div>
        </section>
        <section class="adventure-detail-stats">
          <div><span>DURACIÓN</span><strong>${escapeHTML(e.duration||"—")}</strong></div>
          <div><span>DISTANCIA</span><strong>${Number(e.distance)>0?Number(e.distance).toLocaleString("es-ES")+" km":"—"}</strong></div>
          <div><span>DESNIVEL POSITIVO</span><strong>${Number(e.ascent)>0?Math.round(Number(e.ascent)).toLocaleString("es-ES")+" m":"—"}</strong></div>
        </section>
        <section class="adventure-detail-section">
          <div class="adventure-section-label"><span>02 / PLAN DE SALIDA</span><b>DESCRIPCIÓN</b></div>
          <p>${escapeHTML(e.description||"Todavía no has añadido una descripción para esta aventura.")}</p>
          ${e.gear? `<div class="adventure-detail-legacy"><strong>MATERIAL / NOTAS DE PLANIFICACIÓN</strong><p>${escapeHTML(e.gear)}</p></div>`:""}
        </section>
        <section class="adventure-detail-section">
          <div class="adventure-section-label"><span>03 / MATERIAL</span><b>${assigned.length} ASIGNADOS</b></div>
          <p class="adventure-detail-hint">Pulsa el indicador de cada artículo para cambiar su estado: no incluido, pendiente o preparado.</p>
          <div class="adventure-detail-gear-list">
            ${gear.map(g=>{const on=assignedIds.includes(g.id),done=preparedIds.includes(g.id);return `<article class="gear-assignment-row ${on?"is-assigned":""} ${done?"is-prepared":""}">
              <label class="gear-assignment-check"><input type="checkbox" data-detail-trip-state="${escapeAttr(g.id)}" ${done?"checked":""} ${on&&!done?'data-indeterminate="true"':""} aria-label="${on?(done?"Quitar material de la aventura":"Marcar como preparado"):"Incluir material en la aventura"}" title="${on?(done?"Preparado · pulsa para quitar":"Incluido · pulsa para marcar preparado"):"No incluido · pulsa para añadir"}"><span></span></label>
              <div class="gear-item-copy"><h3>${escapeHTML(g.name)}</h3><p>${escapeHTML(g.category)} · ${g.quantity} ${g.quantity===1?"unidad":"unidades"}</p><small>${formatWeight((Number(g.weight)||0)*(Number(g.quantity)||0))}</small></div>
              <span class="gear-assignment-state">${done?"PREPARADO":on?"PENDIENTE":"NO INCLUIDO"}</span>
            </article>`;}).join("")||'<p class="gear-empty">No hay artículos en el inventario. Añade material desde Inventario para poder asignarlo a esta salida.</p>'}
          </div>
        </section>
        <section class="adventure-detail-section">
          <div class="adventure-section-label"><span>04 / CUADERNO</span><b>OBSERVACIONES</b></div>
          <p>${escapeHTML(e.observations||"No hay observaciones guardadas.")}</p>
        </section>
        <section class="adventure-detail-section">
          <div class="adventure-section-label"><span>05 / GALERÍA</span><b>${(e.photos||[]).length} FOTOGRAFÍAS</b></div>
          ${photos? `<div class="adventure-detail-photos">${photos}</div>`:'<p class="adventure-detail-muted">Todavía no hay fotografías en esta aventura.</p>'}
        </section>
        <div class="adventure-detail-actions"><button class="secondary" id="editAdventureDetail">Editar aventura</button><button class="danger" id="deleteAdventureDetail">Eliminar aventura</button></div>
      </section>
    </section>`;
    document.querySelector("#backToAdventures").onclick=()=>{currentAdventureId=null;renderDiary();};
    document.querySelector("#editAdventureDetail").onclick=()=>openTrip(e);
    document.querySelector("#deleteAdventureDetail").onclick=async()=>{if(confirm("¿Eliminar esta aventura?")){await remove("diary",e.id);entries=await getAll("diary");currentAdventureId=null;renderDiary();}};
    app.querySelectorAll("[data-detail-trip-state]").forEach(c=>{
      c.indeterminate=c.dataset.indeterminate==="true";
      c.onclick=async ev=>{
        ev.preventDefault();
        const current=entries.find(x=>x.id===currentAdventureId);if(!current)return;
        const id=c.dataset.detailTripState;
        const ids=Array.isArray(current.gearIds)?[...current.gearIds]:[];
        const doneIds=Array.isArray(current.preparedGearIds)?[...current.preparedGearIds]:[];
        const on=ids.includes(id),done=doneIds.includes(id);
        if(!on)ids.push(id);
        else if(!done){if(!doneIds.includes(id))doneIds.push(id);}
        else{ids.splice(ids.indexOf(id),1);const j=doneIds.indexOf(id);if(j>=0)doneIds.splice(j,1);}
        current.gearIds=ids;current.preparedGearIds=doneIds;
        await put("diary",current);entries=await getAll("diary");renderAdventureDetail();
      };
    });
  }
  function formatDate(s){ if(!s)return "Fecha no indicada"; const d=new Date(s+"T12:00:00"); return d.toLocaleDateString("es-ES",{day:"2-digit",month:"short",year:"numeric"}); }
  function escapeHTML(s){ const div=document.createElement("div"); div.textContent=s||""; return div.innerHTML; }
  function escapeAttr(s){ return escapeHTML(s).replace(/"/g,"&quot;"); }

  document.querySelectorAll("[data-close-dialog]").forEach(b=>b.onclick=()=>b.closest("dialog").close());
  init().catch(err=>{app.innerHTML=`<h1>No se pudo abrir el cuaderno</h1><p>${escapeHTML(err.message)}</p>`;});
})();
