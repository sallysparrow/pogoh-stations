
/* Very light demo "auth" via localStorage for a scaffold */
const auth = {
  get users(){ return JSON.parse(localStorage.getItem("users")||"{}"); },
  saveUsers(u){ localStorage.setItem("users", JSON.stringify(u)); },
  login(u,p){
    const users=this.users;
    if(users[u] && users[u]===p){ localStorage.setItem("sessionUser", u); window.location.href="dashboard.html"; return; }
    alert("Invalid credentials.");
  },
  register(u,p){
    const users=this.users;
    if(users[u]){ alert("Username already exists."); return; }
    users[u]=p; this.saveUsers(users); localStorage.setItem("sessionUser", u); window.location.href="dashboard.html";
  },
  current(){ return localStorage.getItem("sessionUser")||"guest"; },
};

/* Wire login/register forms */
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");
  const usernameSlot = document.getElementById("usernameSlot");
  if(usernameSlot){ usernameSlot.textContent = auth.current(); }
  if(loginForm){
    loginForm.addEventListener("submit",(e)=>{
      e.preventDefault();
      auth.login(document.getElementById("loginUsername").value.trim(),
                 document.getElementById("loginPassword").value);
    });
  }
  if(registerForm){
    registerForm.addEventListener("submit",(e)=>{
      e.preventDefault();
      const u = document.getElementById("regUsername").value.trim();
      const p = document.getElementById("regPassword").value;
      const c = document.getElementById("regConfirm").value;
      if(p!==c){ alert("Passwords do not match."); return; }
      auth.register(u,p);
    });
  }

  /* If dashboard elements exist, boot the dashboard */
  if(document.getElementById("map")){
    initDashboard();
  }
});

/* Demo station data */
const demoStations = [
  { id: 1, name: "CMU Campus", lat: 40.4433, lng: -79.9436 },
  { id: 2, name: "Schenley Park", lat: 40.4377, lng: -79.9416 },
  { id: 3, name: "Market Square", lat: 40.4406, lng: -80.0009 },
  { id: 4, name: "South Side", lat: 40.4280, lng: -79.9726 },
  { id: 5, name: "Strip District", lat: 40.4540, lng: -79.9836 },
  { id: 6, name: "Bloomfield", lat: 40.4590, lng: -79.9493 },
];

function initDashboard(){
  const user = auth.current();
  const stationList = document.getElementById("stationList");
  const stationName = document.getElementById("stationName");
  const bikeCount = document.getElementById("bikeCount");
  const commentList = document.getElementById("commentList");
  const commentForm = document.getElementById("commentForm");
  const commentInput = document.getElementById("commentInput");

  // Leaflet map
  const map = L.map('map').setView([40.4406, -79.9959], 12);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);

  const markers = new Map();

  // Render station list + markers
  demoStations.forEach(st => {
    const li = document.createElement("li");
    li.textContent = st.name;
    const badge = document.createElement("span");
    badge.className = "muted";
    badge.textContent = "select";
    li.appendChild(badge);
    li.addEventListener("click", ()=> selectStation(st.id));
    stationList.appendChild(li);
    st._li = li;

    const marker = L.marker([st.lat, st.lng]).addTo(map).bindPopup(st.name);
    marker.on("click", ()=> selectStation(st.id));
    markers.set(st.id, marker);
  });

  function selectStation(id){
    // UI state
    demoStations.forEach(s => s._li.classList.toggle("active", s.id===id));
    const st = demoStations.find(s=>s.id===id);
    map.setView([st.lat, st.lng], 14);
    stationName.textContent = st.name;
    const bikes =  Math.max(0, Math.floor(8 + 4*Math.sin(Date.now()/600000 + id) + Math.random()*2)-3);
    bikeCount.textContent = String(bikes);

    // Comments (persist by station + user)
    const key = `comments_${st.id}`;
    const items = JSON.parse(localStorage.getItem(key)||"[]");
    renderComments(items);

    // Trend chart synthetic data
    renderChart(id);
    // Save selection in session
    sessionStorage.setItem("selectedStationId", id);
  }

  // Comments handling
  function renderComments(items){
    commentList.innerHTML = "";
    if(items.length===0){
      const li = document.createElement("li");
      li.innerHTML = `<span class="muted">No comments yet.</span><span></span>`;
      commentList.appendChild(li);
      return;
    }
    items.slice(-8).forEach(it=>{
      const li = document.createElement("li");
      const left = document.createElement("span");
      left.textContent = it.text;
      const right = document.createElement("span");
      right.className = "muted";
      right.textContent = it.time;
      li.append(left,right);
      commentList.appendChild(li);
    });
  }

  commentForm.addEventListener("submit",(e)=>{
    e.preventDefault();
    const text = commentInput.value.trim();
    if(!text) return;
    const id = sessionStorage.getItem("selectedStationId") || demoStations[0].id;
    const key = `comments_${id}`;
    const items = JSON.parse(localStorage.getItem(key)||"[]");
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    items.push({user, text, time});
    localStorage.setItem(key, JSON.stringify(items));
    commentInput.value="";
    renderComments(items);
  });

  // Chart
  let chart;
  function renderChart(seed){
    const ctx = document.getElementById("trendChart").getContext("2d");
    const hours = Array.from({length:12},(_,i)=>`${i+7}:00`);
    const data = hours.map((_,i)=>{
      const v = 3 + Math.sin(i/1.5 + seed) * 2 + (Math.random()*1.2-0.6);
      return Math.max(0, Math.round(v + 3));
    });
    if(chart) chart.destroy();
    chart = new Chart(ctx, {
      type: "line",
      data: { labels: hours, datasets: [{ label: "Bikes available", data, tension:.3 }]},
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{beginAtZero:true, ticks:{stepSize:1}}} }
    });
  }

  // Select initial station
  const saved = Number(sessionStorage.getItem("selectedStationId")) || demoStations[0].id;
  selectStation(saved);
}
