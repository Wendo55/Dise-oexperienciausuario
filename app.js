const data = {
  "Académicos": [
    { nombre: "Juan Pérez", rol: "Coordinador", telefono:"8661234567", ext:"101", horario:"8-4", edificio:"A", direccion:"Oficina 1", estado:"Disponible" },
    { nombre: "María López", rol: "Asistente", telefono:"8662345678", ext:"102", horario:"9-3", edificio:"A", direccion:"Oficina 2", estado:"Ocupado" }
  ],
  "Finanzas": [ 
    { nombre:"Carlos Ruiz", rol:"Jefe de Finanzas", telefono:"8665551111", ext:"201", horario:"8-4", edificio:"B", direccion:"Oficina 3", estado:"Ausente" },
    { nombre:"Laura Martínez", rol:"Contadora", telefono:"8665551112", ext:"202", horario:"8-5", edificio:"B", direccion:"Oficina 4", estado:"Disponible" }
  ],
  "Vinculación": [ 
    { nombre:"Roberto Sánchez", rol:"Coordinador de Vinculación", telefono:"8665552222", ext:"301", horario:"9-5", edificio:"C", direccion:"Oficina 5", estado:"Disponible" },
    { nombre:"Patricia Morales", rol:"Asistente de Vinculación", telefono:"8665552223", ext:"302", horario:"8-3", edificio:"C", direccion:"Oficina 6", estado:"Ocupado" }
  ],
  "Coordinadores": [ 
    { nombre:"Miguel Hernández", rol:"Coordinador de Ingeniería", telefono:"8665553333", ext:"401", horario:"7-3", edificio:"D", direccion:"Oficina 7", estado:"Disponible" },
    { nombre:"Ana García", rol:"Coordinadora de Sistemas", telefono:"8665553334", ext:"402", horario:"8-4", edificio:"D", direccion:"Oficina 8", estado:"Ausente" },
    { nombre:"Jorge Ramírez", rol:"Coordinador de Industrial", telefono:"8665553335", ext:"403", horario:"9-5", edificio:"D", direccion:"Oficina 9", estado:"Disponible" }
  ],
  "Extracurriculares": [ 
    { nombre:"Diana Torres", rol:"Coordinadora de Deportes", telefono:"8665554444", ext:"501", horario:"10-6", edificio:"E", direccion:"Oficina 10", estado:"Disponible" },
    { nombre:"Fernando Díaz", rol:"Coordinador Cultural", telefono:"8665554445", ext:"502", horario:"8-4", edificio:"E", direccion:"Oficina 11", estado:"Ocupado" }
  ],
  "Escolares": [ 
    { nombre:"Claudia Jiménez", rol:"Jefa de Servicios Escolares", telefono:"8665555555", ext:"601", horario:"8-4", edificio:"F", direccion:"Oficina 12", estado:"Disponible" },
    { nombre:"Ricardo Flores", rol:"Asistente Escolar", telefono:"8665555556", ext:"602", horario:"9-5", edificio:"F", direccion:"Oficina 13", estado:"Disponible" },
    { nombre:"Mónica Vargas", rol:"Control Escolar", telefono:"8665555557", ext:"603", horario:"8-3", edificio:"F", direccion:"Oficina 14", estado:"Ausente" }
  ],
  "Direccion": [ 
    { nombre:"Dr. Alberto Mendoza", rol:"Director General", telefono:"8665556666", ext:"701", horario:"8-5", edificio:"G", direccion:"Dirección", estado:"Ocupado" },
    { nombre:"Lic. Carmen Ruiz", rol:"Subdirectora Académica", telefono:"8665556667", ext:"702", horario:"8-4", edificio:"G", direccion:"Subdirección", estado:"Disponible" },
    { nombre:"Ing. Daniel Castro", rol:"Subdirector Administrativo", telefono:"8665556668", ext:"703", horario:"7-4", edificio:"G", direccion:"Subdirección", estado:"Disponible" }
  ]
};
function closeChat() {
  document.getElementById("chatModal").style.display = "none";
}

function showDept(name) {
  document.getElementById("welcome").style.display = "none";
  document.getElementById("deptTitle").textContent = name;
  document.getElementById("deptContent").style.display = "block";

  const grid = document.getElementById("personGrid");
  grid.innerHTML = "";
  const persons = data[name];
  if (!persons || persons.length === 0) { grid.innerHTML = "<p>No hay personal registrado.</p>"; return; }

  persons.forEach(person => {
    const email = person.nombre.toLowerCase().split(" ").join(".") + "@monclova.tecnm.mx";
    const card = document.createElement("div");
    card.className = "person-card";
    card.innerHTML = `
      <div class="photo-container">
        <img src="fotosIA/foto1.jpg">
        <span class="status-dot ${estadoClass(person.estado)}"></span>
        <span class="tooltip">${person.estado}</span>
      </div>
      <div class="info">
        <p><strong>${person.nombre}</strong></p>
        <p>${person.rol}</p>
        <p>Tel: ${person.telefono} Ext: ${person.ext}</p>
        <p>Horario: ${person.horario}</p>
        <p>Edificio: ${person.edificio}</p>
        <p>Dirección: ${person.direccion}</p>
        <p>${email}</p>
      </div>
      <button class="contact-btn">💬 Contactar</button>
    `;
    const dot = card.querySelector(".status-dot");
    const tooltip = card.querySelector(".tooltip");
    dot.addEventListener("mouseenter", () => tooltip.style.display = "block");
    dot.addEventListener("mouseleave", () => tooltip.style.display = "none");
    grid.appendChild(card);
  });
}

function estadoClass(e){
  switch(e){
    case "Disponible": return "available";
    case "Ocupado": return "busy";
    case "Ausente": return "away";
  }
}

const promptBase = `Eres el asistente oficial del TecNM Campus Monclova. Tu misión es dar información REAL, verificada y concreta del instituto.`;

function openChat() { document.getElementById("chatModal").style.display = "flex"; }

async function send() {
  const txt = document.getElementById("txt").value;
  if (!txt.trim()) return;
  addMessage(txt, "user");
  document.getElementById("txt").value = "";
  const typingId = addTyping();
  try {
    const r = await fetch("http://localhost:3000/api/gemini", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: promptBase + "\nPregunta del usuario: " + txt })
    });
    const data = await r.json();
    removeTyping(typingId);
    addMessage(data.respuesta || "Error en el servidor", "assistant");
  } catch (err) { removeTyping(typingId); addMessage("Error de conexión", "assistant"); }
}

function addMessage(text, type) {
  const body = document.getElementById("chatBody");
  const div = document.createElement("div");
  div.className = "msg " + type;
  div.textContent = text;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function addTyping() {
  const body = document.getElementById("chatBody");
  const id = "typing_" + Date.now();
  const div = document.createElement("div");
  div.className = "typing"; div.id = id;
  div.textContent = "La IA está escribiendo...";
  body.appendChild(div);
  return id;
}

function removeTyping(id) { const el = document.getElementById(id); if(el) el.remove(); }

let deferredPrompt;
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', (e) => {
  console.log(' beforeinstallprompt disparado - PWA ES INSTALABLE');
  
  e.preventDefault();
  
  deferredPrompt = e;
  
  installBtn.style.display = 'block';
  
  console.log(' Haz clic en "Instalar App" para agregar a tu pantalla de inicio');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) {
    console.log(' El prompt de instalación no está disponible');
    alert('Para instalar:\n\n1. Toca el menú (⋮)\n2. Selecciona "Agregar a pantalla de inicio"\n3. Confirma la instalación');
    return;
  }

  installBtn.style.display = 'none';
  
  deferredPrompt.prompt();
  
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`Usuario ${outcome === 'accepted' ? 'aceptó' : 'rechazó'} la instalación`);
  
  deferredPrompt = null;
});

window.addEventListener('appinstalled', () => {
  console.log('🎉 ¡PWA instalada exitosamente!');
  deferredPrompt = null;
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(registration => {
        console.log(' Service Worker registrado:', registration.scope);
        
        registration.addEventListener('updatefound', () => {
          console.log('🔄 Nueva versión del Service Worker encontrada');
        });
      })
      .catch(error => {
        console.error(' Error al registrar Service Worker:', error);
      });
  });
}

window.addEventListener('DOMContentLoaded', () => {

  if (window.matchMedia('(display-mode: standalone)').matches) {
    console.log(' App ya instalada - corriendo en modo standalone');
    installBtn.style.display = 'none';
  }
  
  fetch('/manifest.json')
    .then(r => r.json())
    .then(m => console.log(' Manifest cargado:', m))
    .catch(e => console.error(' Error cargando manifest:', e));
});