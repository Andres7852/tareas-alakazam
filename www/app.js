(function () {
  var K = 'tareas-v1', MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'], COLORES = ['#4C8DFF','#F2C230','#5FD39A','#F0525A','#C08BFF','#FF9F4A'];
  var TONOS = { 'default': 'Predeterminado del celular', suave: 'Suave', campana: 'Campana', fantasma: 'Fantasma' };
  var DIF = { alta: 7, media: 3, baja: 1 }, PARCIAL = 3;
  var $ = function (id) { return document.getElementById(id); };
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function hoy() { return ymd(new Date()); }
  function addM(m, n) { var d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1); }
  function dias(f) { var a = f.split('-'), h = hoy().split('-'); return Math.round((new Date(+a[0], a[1] - 1, +a[2]) - new Date(+h[0], h[1] - 1, +h[2])) / 864e5); }
  function larga(f) { return +f.slice(8) + ' de ' + MESES[+f.slice(5, 7) - 1]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cargar() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    d = d && d.tareas ? d : { tareas: [] };
    d.clases = d.clases || []; d.avisos = d.avisos !== false; d.tono = TONOS[d.tono] ? d.tono : 'default';
    return d;
  }
  var S = cargar(), tab = 'tareas', ver = hoy().slice(0, 7), sel = hoy(), cola = Promise.resolve();
  function guardar() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) {} }
  function cambio() { guardar(); pintar(); programar(); }
  function materias() { var u = {}; S.clases.forEach(function (c) { u[c.materia] = 1; }); return Object.keys(u).sort(); }
  function color(m) { var h = 0; for (var i = 0; i < m.length; i++) h = (h * 31 + m.charCodeAt(i)) % 997; return COLORES[h % COLORES.length]; }
  function chip(m) { return '<span class="chip" style="background:' + color(m) + '">' + esc(m) + '</span>'; }
  function cuando(t) {
    var d = dias(t.fecha);
    return d < 0 ? 'Venció hace ' + (-d) + (d === -1 ? ' día' : ' días') : d === 0 ? 'Es hoy' : d === 1 ? 'Es mañana' : 'Faltan ' + d + ' días · ' + larga(t.fecha);
  }
  function etiqueta(t) { return t.tipo === 'parcial' ? 'Parcial' : 'Trabajo · dificultad ' + t.dif; }

  /* ---------- Vistas ---------- */
  function vTareas() {
    var pend = S.tareas.filter(function (t) { return !t.hecha; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    var h = '<div class="hero"><img src="s/65.gif" alt="Alakazam"><div><small>Pendientes</small><div class="big">' + pend.length + '</div><small>' + (pend.length ? 'Lo próximo: ' + esc(pend[0].titulo) + ' (' + cuando(pend[0]).toLowerCase() + ')' : 'Estás al día.') + '</small></div></div>';
    if (!pend.length) h += '<p class="vacio">Sin pendientes. Toca + para agregar un trabajo o un parcial.</p>';
    pend.forEach(function (t) {
      var d = dias(t.fecha);
      h += '<div class="cobro">' + chip(t.materia) + '<span class="suave">' + etiqueta(t) + '</span><b>' + esc(t.titulo) + '</b><span class="' + (d < 0 ? 'neg' : 'suave') + '">' + cuando(t) + '</span><div class="btns"><button class="pri" data-hecha="' + t.id + '">Hecha</button><button class="sec" data-del="' + t.id + '">Quitar</button></div></div>';
    });
    var hs = S.tareas.filter(function (t) { return t.hecha; });
    if (hs.length) { h += '<h2>Hechas</h2>'; hs.forEach(function (t) { h += '<div class="mov"><div class="hecha"><p>' + esc(t.titulo) + '</p><small class="suave">' + esc(t.materia) + ' · ' + t.fecha + '</small></div><button class="x" data-del="' + t.id + '" aria-label="Borrar">×</button></div>'; }); }
    return h;
  }
  function vCal() {
    var y = +ver.slice(0, 4), mo = +ver.slice(5, 7) - 1, off = (new Date(y, mo, 1).getDay() + 6) % 7, n = new Date(y, mo + 1, 0).getDate();
    var h = '<div class="nav"><button data-m="-1" aria-label="Mes anterior">‹</button><b>' + MESES[mo] + ' ' + y + '</b><button data-m="1" aria-label="Mes siguiente">›</button></div><div class="cal">';
    ['L','M','M','J','V','S','D'].forEach(function (l) { h += '<i>' + l + '</i>'; });
    for (var i = 0; i < off; i++) h += '<span></span>';
    for (var d = 1; d <= n; d++) {
      var f = ver + '-' + p2(d), dots = S.tareas.filter(function (t) { return t.fecha === f; }).slice(0, 3).map(function (t) { return '<s class="' + (t.hecha ? 'h' : t.tipo === 'parcial' ? 'p' : '') + '"></s>'; }).join('');
      h += '<button class="dia' + (f === hoy() ? ' hoy' : '') + (f === sel ? ' sel' : '') + '" data-dia="' + f + '">' + d + '<em>' + dots + '</em></button>';
    }
    h += '</div><p class="nota"><span style="color:var(--mor)">●</span> trabajo &nbsp; <span class="neg">●</span> parcial &nbsp; <span class="suave">●</span> hecha</p><h2>' + larga(sel) + '</h2>';
    var l = S.tareas.filter(function (t) { return t.fecha === sel; });
    if (!l.length) h += '<p class="vacio">Nada para este día.</p>';
    l.forEach(function (t) { h += '<div class="cobro">' + chip(t.materia) + '<span class="suave">' + etiqueta(t) + (t.hecha ? ' · hecha' : '') + '</span><b>' + esc(t.titulo) + '</b></div>'; });
    return h;
  }
  function vHorario() {
    var hd = (new Date().getDay() + 6) % 7, h = '';
    if (!S.clases.length) h += '<p class="vacio">Agrega tus clases del semestre. De aquí salen las materias para tus trabajos.</p>';
    DIAS.forEach(function (nombre, i) {
      var l = S.clases.filter(function (c) { return c.dia === i; }).sort(function (a, b) { return a.ini < b.ini ? -1 : 1; });
      if (!l.length) return;
      h += '<h2 class="' + (i === hd ? 'hoyd' : '') + '">' + nombre + (i === hd ? ' · hoy' : '') + '</h2>';
      l.forEach(function (c) { h += '<div class="mov"><div class="cl" style="border-color:' + color(c.materia) + '"><p>' + esc(c.materia) + '</p><small class="suave">' + c.ini + ' – ' + c.fin + (c.salon ? ' · ' + esc(c.salon) : '') + '</small></div><button class="x" data-delc="' + c.id + '" aria-label="Borrar">×</button></div>'; });
    });
    h += '<h2>Agregar clase</h2><label>Materia<input id="cm" list="lm" placeholder="Cálculo"></label><datalist id="lm">' + materias().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist>';
    h += '<label>Día<select id="cd">' + DIAS.map(function (d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('') + '</select></label><div class="grid" style="grid-template-columns:1fr 1fr"><label>Inicio<input id="ci" type="time" value="07:00"></label><label>Fin<input id="cf" type="time" value="09:00"></label></div><label>Salón (opcional)<input id="cs"></label><div class="btns"><button class="pri" id="addc">Agregar clase</button></div>';
    return h;
  }
  function vAjustes() {
    var h = '<label class="chk"><input type="checkbox" id="avisos"' + (S.avisos ? ' checked' : '') + '> Activar avisos de entregas y parciales</label>';
    h += '<p class="nota">Trabajo de dificultad alta: 7 días antes · media: 3 días · baja: 1 día. Parcial: 3 días antes. Los avisos llegan a las 8:00 a. m.</p>';
    h += '<label>Tono del aviso<select id="tono">' + Object.keys(TONOS).map(function (k) { return '<option value="' + k + '"' + (S.tono === k ? ' selected' : '') + '>' + TONOS[k] + '</option>'; }).join('') + '</select></label><div class="btns"><button class="sec" id="probar">Probar aviso</button></div>';
    h += '<h2>Copia de seguridad</h2><p class="nota">Tus datos viven solo en este celular.</p><div class="btns"><button class="sec" id="copiar">Copiar copia</button><button class="sec" id="restaurar">Restaurar copia</button></div>';
    return h;
  }
  function pintar() {
    document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
    $('titulo').textContent = { tareas: 'Tareas', cal: 'Calendario', horario: 'Horario', ajustes: 'Ajustes' }[tab];
    $('mas').hidden = tab === 'horario' || tab === 'ajustes';
    $('vista').innerHTML = { tareas: vTareas, cal: vCal, horario: vHorario, ajustes: vAjustes }[tab]();
  }

  /* ---------- Avisos ---------- */
  function LN() { var C = window.Capacitor; return C && C.Plugins && C.Plugins.LocalNotifications; }
  function avisos() {
    var out = [], ahora = new Date();
    S.tareas.forEach(function (t) {
      if (t.hecha) return;
      var n = t.tipo === 'parcial' ? PARCIAL : DIF[t.dif], p = t.fecha.split('-'), at = new Date(+p[0], +p[1] - 1, +p[2] - n, 8, 0, 0);
      if (at <= ahora) return;
      out.push({ at: at, t: (t.tipo === 'parcial' ? 'Parcial' : 'Entrega') + ' ' + (n === 1 ? 'mañana' : 'en ' + n + ' días') + ': ' + t.materia, b: t.titulo + ' · ' + larga(t.fecha) });
    });
    out.sort(function (a, b) { return a.at - b.at; });
    return out.slice(0, 60);
  }
  function canales(ln) {
    return Promise.all(Object.keys(TONOS).map(function (k) {
      var c = { id: 'tono-' + k, name: 'Avisos de tareas · ' + TONOS[k], description: 'Entregas y parciales', importance: 4, visibility: 1, vibration: true };
      if (k !== 'default') c.sound = k + '.wav';
      return ln.createChannel(c);
    }));
  }
  function permiso(ln, pedir) {
    return ln.checkPermissions().then(function (p) { return (pedir && (p.display === 'prompt' || p.display === 'prompt-with-rationale')) ? ln.requestPermissions() : p; });
  }
  function programar() {
    var ln = LN(); if (!ln) return cola;
    cola = cola.then(function () {
      return permiso(ln, S.avisos).then(function (p) {
        return ln.getPending().then(function (pe) {
          var ids = (pe.notifications || []).filter(function (n) { return n.id !== 99999; }).map(function (n) { return { id: n.id }; });
          return ids.length ? ln.cancel({ notifications: ids }) : null;
        }).then(function () {
          if (!S.avisos || p.display !== 'granted') return null;
          var l = avisos(); if (!l.length) return null;
          return canales(ln).then(function () {
            return ln.schedule({ notifications: l.map(function (a, i) { return { id: i + 1, title: a.t, body: a.b, channelId: 'tono-' + S.tono, smallIcon: 'ic_stat_alakazam', schedule: { at: a.at, allowWhileIdle: true } }; }) });
          });
        });
      });
    }).catch(function () {});
    return cola;
  }
  function probar() {
    var ln = LN();
    if (!ln) { alert('El aviso de prueba solo funciona en la app instalada en el celular.'); return; }
    permiso(ln, true).then(function (p) {
      if (p.display !== 'granted') { alert('Activa el permiso de notificaciones de esta app en los ajustes del celular.'); return; }
      return canales(ln).then(function () {
        return ln.schedule({ notifications: [{ id: 99999, title: 'Tareas Alakazam', body: 'Así sonará tu aviso.', channelId: 'tono-' + S.tono, smallIcon: 'ic_stat_alakazam', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] });
      }).then(function () { alert('Listo: el aviso llega en 5 segundos. Sal de la app para verlo y oírlo.'); });
    }).catch(function () { alert('No se pudo programar el aviso de prueba.'); });
  }

  /* ---------- Eventos ---------- */
  document.querySelector('.tabs').addEventListener('click', function (e) { if (e.target.dataset.t) { tab = e.target.dataset.t; pintar(); window.scrollTo(0, 0); } });
  $('eng').onclick = function () { tab = 'ajustes'; pintar(); window.scrollTo(0, 0); };
  $('vista').addEventListener('click', function (e) {
    var d = e.target.dataset, i = e.target.id;
    if (d.m) { ver = addM(ver, +d.m); pintar(); }
    else if (d.dia) { sel = d.dia; pintar(); }
    else if (d.hecha) { S.tareas.forEach(function (t) { if (t.id === d.hecha) t.hecha = true; }); cambio(); }
    else if (d.del) { if (confirm('¿Quitar esta tarea?')) { S.tareas = S.tareas.filter(function (t) { return t.id !== d.del; }); cambio(); } }
    else if (d.delc) { if (confirm('¿Borrar esta clase?')) { S.clases = S.clases.filter(function (c) { return c.id !== d.delc; }); cambio(); } }
    else if (i === 'addc') {
      var m = $('cm').value.trim(), ini = $('ci').value, fin = $('cf').value;
      if (!m || !ini || !fin) { alert('Escribe la materia y las horas de inicio y fin.'); return; }
      if (fin <= ini) { alert('La hora de fin debe ser después de la de inicio.'); return; }
      S.clases.push({ id: id(), materia: m, dia: +$('cd').value, ini: ini, fin: fin, salon: $('cs').value.trim() }); cambio();
    }
    else if (i === 'probar') probar();
    else if (i === 'copiar') { var j = JSON.stringify(S); (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(function () { alert('Copia lista. Pégala en una nota o en un chat contigo mismo.'); }, function () { prompt('Copia este texto:', j); }); }
    else if (i === 'restaurar') { var t = prompt('Pega aquí tu copia de seguridad:'); if (t) { try { var o = JSON.parse(t); if (!o.tareas) throw 0; localStorage.setItem(K, t); S = cargar(); cambio(); } catch (x) { alert('Ese texto no es una copia válida.'); } } }
  });
  $('vista').addEventListener('change', function (e) {
    if (e.target.id === 'avisos') { S.avisos = e.target.checked; guardar(); programar(); }
    else if (e.target.id === 'tono') { S.tono = e.target.value; guardar(); programar(); }
  });
  var hoja = $('hoja'), form = $('form');
  function tipoSel() { $('ldif').hidden = form.tipo.value === 'parcial'; }
  $('tipo').addEventListener('change', tipoSel);
  $('mas').onclick = function () {
    var ms = materias();
    if (!ms.length) { alert('Primero agrega tus clases en la pestaña Horario: de ahí salen tus materias.'); tab = 'horario'; pintar(); return; }
    form.reset(); $('fecha').value = hoy(); tipoSel();
    $('mat').innerHTML = ms.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
    hoja.hidden = false;
  };
  $('cancelar').onclick = function () { hoja.hidden = true; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tipo = form.tipo.value, f = $('fecha').value, ttl = $('ttl').value.trim();
    if (!ttl || !f) return;
    S.tareas.push({ id: id(), titulo: ttl, materia: $('mat').value, fecha: f, tipo: tipo, dif: tipo === 'parcial' ? '' : $('dif').value, hecha: false });
    sel = f; ver = f.slice(0, 7); hoja.hidden = true; cambio();
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { if (hoja.hidden && tab !== 'ajustes' && tab !== 'horario') pintar(); programar(); } });
  guardar(); pintar(); programar();
})();
