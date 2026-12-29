(function () {
  var K = 'tareas-v1', MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  var DIAS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'], COLORES = ['#6FA8FF','#FFD24A','#6FE0A8','#FF7A80','#C9A0FF','#FFB067','#5FD6E0'];
  var TONOS = { 'default': 'Predeterminado del celular', suave: 'Suave', campana: 'Campana', fantasma: 'Fantasma' };
  var HORAS = ['6-8','8-10','10-12','12-2','2-4','4-6','6-8','8-10'], PXH = 36, AJ = { sem: 'Semestre', cla: 'Clases', not: 'Notas', pom: 'Pomodoro', mas: 'Mascota', avi: 'Avisos', cop: 'Copia de seguridad' };
  var SEED = [['Ecuaciones diferenciales',2,'10:00','12:00','5-305','2'],['Ecuaciones diferenciales',4,'10:00','12:00','5-209','2'],['Análisis numérico',2,'12:00','14:00','14-203','62'],['Análisis numérico',4,'12:00','14:00','14-203','62'],['Formulación y evaluación de proyectos',1,'08:00','10:00','5-213','406'],['Formulación y evaluación de proyectos',3,'08:00','10:00','5-207','406'],['Validación y verificación de software',1,'10:00','12:00','14-207','61'],['Validación y verificación de software',3,'10:00','12:00','12-301','61'],['Desarrollo de aplicaciones móviles',0,'18:00','22:00','14-206','61'],['Redes y comunicaciones IP',3,'14:00','18:00','14-115','63'],['Libre elección: Comunicación asertiva',1,'12:00','14:00','15-305','2']];
  var $ = function (id) { return document.getElementById(id); };
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function hoy() { return ymd(new Date()); }
  function addM(m, n) { var d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1); }
  function dias(f) { var a = f.split('-'), h = hoy().split('-'); return Math.round((new Date(+a[0], a[1] - 1, +a[2]) - new Date(+h[0], h[1] - 1, +h[2])) / 864e5); }
  function larga(f) { return +f.slice(8) + ' de ' + MESES[+f.slice(5, 7) - 1]; }
  function hmin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function id() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function cargar() {
    var d = null; try { d = JSON.parse(localStorage.getItem(K)); } catch (e) {}
    d = d && d.tareas ? d : { tareas: [] };
    d.clases = d.clases || []; d.dias = Object.assign({ alta: 7, media: 3, baja: 1, parcial: 3 }, d.dias || {});
    d.notas = d.notas || {}; d.nc = Object.assign({ final: 25, min: 3, max: 5 }, d.nc || {}); d.umb = Object.assign({ a: 3, b: 7 }, d.umb || {}); d.avisos = d.avisos !== false; d.tono = TONOS[d.tono] ? d.tono : 'default'; d.shiny = !!d.shiny; d.mega = d.mega === 'y' ? 'y' : 'x';
    d.pomo = Object.assign({ work: 25, brk: 5, lbrk: 15, autoBrk: false, total: 0, log: [] }, d.pomo || {});
    if (!Array.isArray(d.pomo.log)) d.pomo.log = [];
    if (!d.sems || !d.sems.length) { d.sems = [{ id: 's1', nombre: 'Semestre actual' }]; d.sem = 's1'; }
    if (!d.sems.some(function (s) { return s.id === d.sem; })) d.sem = d.sems[0].id;
    d.clases.forEach(function (c) { if (!c.sem) c.sem = d.sems[0].id; });
    d.tareas.forEach(function (t) { if (!t.sem) t.sem = d.sems[0].id; });
    return d;
  }
  var S = cargar(), tab = 'tareas', ver = hoy().slice(0, 7), sel = hoy(), cola = Promise.resolve(), edC = null, aj = null, nm = null, nedit = null, fTar = 'all', simNotas = {};
  var pMode = 'work', pRun = false, pEnd = 0, pRem = S.pomo.work * 60, pTaskId = '', pCycle = 1, pTick = null;
  function guardar() { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { aviso('No se pudo guardar (almacenamiento lleno).'); } }
  function cambio() { guardar(); pintar(); programar(); }
  function sem() { return S.sems.filter(function (s) { return s.id === S.sem; })[0]; }
  function cls() { return S.clases.filter(function (c) { return c.sem === S.sem; }); }
  function tars() { return S.tareas.filter(function (t) { return t.sem === S.sem; }); }
  function materias() { var u = {}; cls().forEach(function (c) { u[c.materia] = 1; }); return Object.keys(u).sort(); }
  function color(m) { var h = 0; for (var i = 0; i < m.length; i++) h = (h * 31 + m.charCodeAt(i)) % 997; return COLORES[h % COLORES.length]; }
  function chip(m) { return '<span class="chip" style="background:' + color(m) + '">' + esc(m) + '</span>'; }
  function semLinea() { return '<p class="nota" style="margin:0 0 10px">' + esc(sem().nombre) + '</p>'; }
  function img(n) { return 's/' + (S.shiny ? 'shiny_' : '') + n + '.gif'; }
  function mascota(n) {
    var m = S.mega === 'y' ? [10035, 'Mega Charizard Y'] : [10034, 'Mega Charizard X'];
    return n === 0 ? [m[0], m[1], 'Estás al día. ¡Poder máximo!'] : n <= S.umb.a ? [6, 'Charizard', 'Todo bajo control.'] : n <= S.umb.b ? [5, 'Charmeleon', 'Se te están acumulando.'] : [4, 'Charmander', 'Hay muchas pendientes: ¡a ponerse al día!'];
  }
  function cuando(t) {
    var d = dias(t.fecha);
    return d < 0 ? 'Venció hace ' + (-d) + (d === -1 ? ' día' : ' días') : d === 0 ? 'Es hoy' : d === 1 ? 'Es mañana' : 'Faltan ' + d + ' días · ' + larga(t.fecha);
  }
  function etiqueta(t) { return t.tipo === 'parcial' ? 'Parcial' : 'Trabajo · dificultad ' + t.dif; }

  /* ---------- Toast ---------- */
  var borrado = null, tt = null;
  function aviso(txt, fn) {
    var el = $('toast');
    borrado = fn || null;
    el.innerHTML = '<span>' + esc(txt) + '</span>' + (fn ? '<button id="deshacer">Deshacer</button>' : '');
    el.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(function () { el.hidden = true; borrado = null; }, 6500);
  }
  $('toast').addEventListener('click', function (e) {
    if (e.target.id === 'deshacer' && borrado) {
      var fn = borrado; borrado = null; $('toast').hidden = true; fn(); cambio();
    }
  });

  /* ---------- Vistas ---------- */
  function addDias(f, n) { var p = f.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2] + n); return ymd(d); }
  function vTareas() {
    var todasPend = tars().filter(function (t) { return !t.hecha; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    var pend = fTar === 'all' ? todasPend : todasPend.filter(function (t) { return t.tipo === fTar; });
    var n = todasPend.length, e = mascota(n);
    var todasSem = tars(), hechasSem = todasSem.filter(function (t) { return t.hecha; }).length;
    var pctSem = todasSem.length ? Math.round((hechasSem / todasSem.length) * 100) : 0;
    var h = semLinea() + '<div class="hero"><img src="' + img(e[0]) + '" alt="' + e[1] + '"><div style="flex:1"><small>Pendientes</small><div class="big">' + n + '</div><div class="pbar" style="margin:4px 0 6px"><div class="pfill" style="width:' + pctSem + '%"></div></div><small>' + e[2] + (todasSem.length ? ' · ' + hechasSem + '/' + todasSem.length + ' del semestre (' + pctSem + '%)' : '') + (n ? ' · Próximo: ' + esc(todasPend[0].titulo) + ' (' + cuando(todasPend[0]).toLowerCase() + ').' : '') + '</small></div></div>';
    var hd = (new Date().getDay() + 6) % 7;
    var clHoy = cls().filter(function (c) { return c.dia === hd; }).sort(function (a, b) { return a.ini < b.ini ? -1 : 1; });
    if (clHoy.length) {
      h += '<div class="hoy-box"><small>Clases de hoy (' + DIAS[hd] + ')</small>';
      clHoy.forEach(function (c) { h += '<div class="hoy-cl"><b>' + esc(c.materia) + '</b><span>' + c.ini + '–' + c.fin + (c.salon ? ' · ' + esc(c.salon) : '') + '</span></div>'; });
      h += '</div>';
    }
    if (n) {
      h += '<div class="sub">' + [['all', 'Todas (' + n + ')'], ['trabajo', 'Trabajos'], ['parcial', 'Parciales']].map(function (x) {
        return '<button data-ftar="' + x[0] + '" class="' + (fTar === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
      }).join('') + '</div>';
    }
    if (!pend.length) h += '<p class="vacio">' + (n ? 'No hay pendientes de este tipo.' : 'Sin pendientes. Toca + para agregar un trabajo o un parcial.') + '</p>';
    pend.forEach(function (t) {
      var d = dias(t.fecha), subsHtml = '';
      if (t.subs && t.subs.length) {
        var doneC = t.subs.filter(function (s) { return s.ok; }).length;
        subsHtml = '<div class="pbar" style="margin:6px 0"><div class="pfill" style="width:' + Math.round((doneC / t.subs.length) * 100) + '%"></div></div><div class="subs">';
        t.subs.forEach(function (s, idx) {
          subsHtml += '<button class="sub-i' + (s.ok ? ' ok' : '') + '" data-subt="' + t.id + ':' + idx + '"><i>' + (s.ok ? '✓' : '') + '</i><span>' + esc(s.t) + '</span></button>';
        });
        subsHtml += '</div>';
      }
      h += '<div class="cobro">' + chip(t.materia) + '<span class="suave">' + etiqueta(t) + '</span><b>' + esc(t.titulo) + '</b>' + (t.nota ? '<p class="nota" style="margin:0 0 6px">' + esc(t.nota) + '</p>' : '') + subsHtml + '<span class="' + (d < 0 ? 'neg' : 'suave') + '">' + cuando(t) + '</span><div class="btns"><button class="pri" data-hecha="' + t.id + '">Hecha</button><button class="sec" data-foco="' + t.id + '">Foco</button><button class="sec" data-posp="' + t.id + '">+1 día</button><button class="sec" data-et="' + t.id + '">Editar</button><button class="sec" data-del="' + t.id + '">Quitar</button></div></div>';
    });
    if (n) h += '<div class="btns" style="margin-top:14px"><button class="sec" id="copiar-pend">Copiar lista de pendientes</button></div>';
    var hs = tars().filter(function (t) { return t.hecha; });
    if (hs.length) {
      h += '<h2>Hechas</h2>';
      hs.forEach(function (t) {
        h += '<div class="mov"><div class="hecha" data-reab="' + t.id + '" title="Tocar para reactivar"><p>' + esc(t.titulo) + '</p><small class="suave">' + esc(t.materia) + ' · ' + t.fecha + ' · toca para reactivar</small></div><button class="x" data-del="' + t.id + '" aria-label="Borrar">×</button></div>';
      });
    }
    return h;
  }
  function vCal() {
    var y = +ver.slice(0, 4), mo = +ver.slice(5, 7) - 1, off = (new Date(y, mo, 1).getDay() + 6) % 7, nd = new Date(y, mo + 1, 0).getDate(), T = tars();
    var h = semLinea() + '<div class="nav"><button data-m="-1" aria-label="Mes anterior">‹</button><b>' + MESES[mo] + ' ' + y + '</b><button data-m="1" aria-label="Mes siguiente">›</button></div><div class="cal">';
    ['L','M','M','J','V','S','D'].forEach(function (l) { h += '<i>' + l + '</i>'; });
    for (var i = 0; i < off; i++) h += '<span></span>';
    for (var d = 1; d <= nd; d++) {
      var f = ver + '-' + p2(d), dots = T.filter(function (t) { return t.fecha === f; }).slice(0, 3).map(function (t) { return '<s class="' + (t.hecha ? 'h' : t.tipo === 'parcial' ? 'p' : '') + '"></s>'; }).join('');
      h += '<button class="dia' + (f === hoy() ? ' hoy' : '') + (f === sel ? ' sel' : '') + '" data-dia="' + f + '">' + d + '<em>' + dots + '</em></button>';
    }
    h += '</div><p class="nota"><span style="color:var(--accent)">●</span> trabajo &nbsp; <span class="neg">●</span> parcial &nbsp; <span class="suave">●</span> hecha</p>';
    h += '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:16px"><h2>' + larga(sel) + '</h2><button class="sec" id="add-sel" style="padding:7px 14px;font-size:.85rem">+ Agregar aquí</button></div>';
    var l = T.filter(function (t) { return t.fecha === sel; });
    if (!l.length) h += '<p class="vacio">Nada para este día.</p>';
    l.forEach(function (t) { h += '<div class="cobro">' + chip(t.materia) + '<span class="suave">' + etiqueta(t) + (t.hecha ? ' · hecha' : '') + '</span><b>' + esc(t.titulo) + '</b></div>'; });
    var sp = sel.split('-'), sd = (new Date(+sp[0], +sp[1] - 1, +sp[2]).getDay() + 6) % 7;
    var clDia = cls().filter(function (c) { return c.dia === sd; }).sort(function (a, b) { return a.ini < b.ini ? -1 : 1; });
    if (clDia.length) {
      h += '<h2>Clases del ' + DIAS[sd].toLowerCase() + '</h2>';
      clDia.forEach(function (c) {
        h += '<div class="mov"><div class="cl" style="border-color:' + color(c.materia) + '"><p>' + esc(c.materia) + '</p><small class="suave">' + c.ini + ' – ' + c.fin + (c.salon ? ' · ' + esc(c.salon) : '') + '</small></div></div>';
      });
    }
    return h;
  }
  function vHorario() {
    var cl = cls(), dd = [0, 1, 2, 3, 4], hd = (new Date().getDay() + 6) % 7;
    [5, 6].forEach(function (d) { if (cl.some(function (c) { return c.dia === d; })) dd.push(d); });
    var h = semLinea() + '<div class="hwrap"><div class="hg" style="--n:' + dd.length + '"><div class="hh hc"></div>';
    dd.forEach(function (d) { h += '<div class="hh' + (d === hd ? ' hoyd' : '') + '">' + DIAS[d].slice(0, 3) + '</div>'; });
    h += '<div class="hc">' + HORAS.map(function (l) { return '<div class="hl">' + l + '</div>'; }).join('') + '</div>';
    dd.forEach(function (d) {
      h += '<div class="dc">';
      cl.filter(function (c) { return c.dia === d; }).forEach(function (c) {
        var a = Math.max(hmin(c.ini), 360), b = Math.min(hmin(c.fin), 1320); if (b <= a) return;
        h += '<button class="blq" data-blq="' + c.id + '" style="top:' + ((a - 360) * PXH / 60) + 'px;height:' + ((b - a) * PXH / 60 - 2) + 'px;background:' + color(c.materia) + '"><b>' + esc(c.materia) + '</b>' + (c.salon ? '<span>' + esc(c.salon) + '</span>' : '') + '</button>';
      });
      h += '</div>';
    });
    h += '</div></div><p class="nota">Toca una clase para ver su grupo y su profesor. Para editarla, ve a Ajustes › Clases.</p>';
    if (!cl.length) h += '<p class="vacio">Este semestre aún no tiene clases. Agrégalas en Ajustes › Clases (la tuerca de arriba).</p>';
    return h;
  }
  /* ---------- Notas ---------- */
  function nkey(m) { return S.sem + '|' + m; }
  function comps(m) { return S.notas[nkey(m)] || []; }
  function nnum(t) { var v = parseFloat(String(t).replace(',', '.')); return isNaN(v) ? null : v; }
  function f2(x) { return (Math.round(x * 100) / 100).toFixed(2).replace('.', ','); }
  function nres(m, usarSim) {
    var r = { acum: 0, reg: 0, pend: 0, F: S.nc.final }, tope = 100 - S.nc.final;
    comps(m).forEach(function (c) {
      var nt = c.nota != null ? c.nota : (usarSim && simNotas[c.id] != null ? simNotas[c.id] : null);
      r.reg += c.peso;
      if (nt != null) r.acum += nt * c.peso / 100; else r.pend += c.peso;
    });
    r.falta = Math.max(0, tope - r.reg); r.sinCalificar = r.pend + r.falta; r.need = (S.nc.min - r.acum) / (r.F / 100); r.tope = tope;
    return r;
  }
  function veredicto(r) {
    if (r.need <= 0) return ['¡Ya aprobaste!', 'Con lo que llevas alcanzas ' + f2(S.nc.min) + ' aunque saques 0 en el final.'];
    if (r.need > S.nc.max) return ['No alcanza por ahora', 'Necesitarías ' + f2(r.need) + ' en el final y el máximo es ' + f2(S.nc.max) + '.' + (r.sinCalificar > 0 ? ' Pero aún faltan por calificar o registrar notas, así que puede cambiar.' : '')];
    return [(r.sinCalificar > 0 ? 'Como máximo necesitas ' : 'Necesitas ') + f2(r.need), 'en el examen final (' + r.F + ' %) para llegar a ' + f2(S.nc.min) + '.'];
  }
  function vNotas() {
    var ms = materias(), h = semLinea();
    if (!ms.length) return h + '<p class="vacio">Primero agrega tus clases en Ajustes › Clases: de ahí salen tus materias.</p>';
    if (nm && ms.indexOf(nm) < 0) nm = null;
    if (!nm) {
      h += '<p class="nota">Toca una materia para llevar sus notas y ver cuánto necesitas en el final.</p>';
      ms.forEach(function (m) {
        var r = nres(m), t = comps(m).length ? 'Llevas ' + f2(r.acum) + ' · ' + (r.need <= 0 ? 'Ya aprobaste' : r.need > S.nc.max ? 'No alcanza por ahora' : 'Final: ' + (r.sinCalificar > 0 ? 'máx. ' : '') + f2(r.need)) : 'Sin notas todavía';
        var pctA = Math.min(100, Math.round((r.acum / S.nc.max) * 100)), pctMin = Math.min(100, Math.round((S.nc.min / S.nc.max) * 100));
        h += '<button class="menu" data-nm="' + esc(m) + '"><span style="flex:1;padding-right:10px">' + chip(m) + '<small style="display:block;margin-top:6px">' + t + '</small><div class="pbar"><div class="pfill" style="width:' + pctA + '%;background:' + (r.acum >= S.nc.min ? 'var(--verde)' : 'var(--accent)') + '"></div><span class="pmark" style="left:' + pctMin + '%"></span></div></span><i>›</i></button>';
      });
      return h;
    }
    var r = nres(nm, true), v = veredicto(r), L = comps(nm);
    var haySim = L.some(function (c) { return c.nota == null && simNotas[c.id] != null; });
    h += '<button class="atras" id="nback">‹ Notas</button><div class="cobro">' + chip(nm) + (haySim ? '<span class="suave">Simulación activa</span>' : '') + '<div class="nbig">' + v[0] + '</div><span class="suave">' + v[1] + '</span></div>';
    h += '<div class="fila"><span class="suave">' + (haySim ? 'Acumulado simulado' : 'Llevas acumulado') + '</span><b>' + f2(r.acum) + '</b></div><div class="fila"><span class="suave">Porcentaje registrado</span><span>' + r.reg + ' de ' + r.tope + ' %</span></div>';
    if (r.reg > r.tope) h += '<p class="nota neg">Tus porcentajes suman más del ' + r.tope + ' %. Revisa los valores.</p>';
    else if (r.sinCalificar > 0) h += '<p class="nota">Aún falta calificar o registrar el ' + r.sinCalificar + ' % del ' + r.tope + ' %. Puedes escribir notas de prueba abajo sin guardarlas.</p>';
    h += '<h2>Notas</h2>';
    if (!L.length) h += '<p class="vacio">Agrega tus parciales, trabajos y demás con su porcentaje.</p>';
    L.forEach(function (c) {
      if (c.nota == null) {
        var sv = simNotas[c.id] != null ? String(simNotas[c.id]).replace('.', ',') : '';
        h += '<div class="mov"><div data-nedit="' + c.id + '"><p>' + esc(c.nombre) + '</p><small class="suave">' + c.peso + ' % · toca para editar</small></div><input class="sim-in" data-sim="' + c.id + '" inputmode="decimal" placeholder="Sim." value="' + sv + '"></div>';
      } else {
        h += '<div class="mov" data-nedit="' + c.id + '"><div><p>' + esc(c.nombre) + '</p><small class="suave">' + c.peso + ' % del total</small></div><b>' + f2(c.nota) + '</b></div>';
      }
    });
    h += '<div class="mov"><div><p>Examen final</p><small class="suave">' + r.F + ' % del total</small></div><b class="' + (r.need > 0 && r.need <= S.nc.max ? 'pos' : 'suave') + '">' + (r.need <= 0 ? '—' : f2(r.need)) + '</b></div>';
    h += '<div class="btns"><button class="pri" id="nadd">Agregar nota</button>' + (haySim ? '<button class="sec" id="nsim-clr">Limpiar simulación</button>' : '') + '</div>';
    return h;
  }
  function abrirN(cid) {
    var c = cid ? comps(nm).filter(function (x) { return x.id === cid; })[0] : null; nedit = c ? c.id : null;
    $('info').innerHTML = '<b>' + (c ? 'Editar' : 'Nueva nota') + ' · ' + esc(nm) + '</b><label>Nombre<input id="n1" placeholder="Parcial 1" value="' + esc(c ? c.nombre : '') + '"></label><label>Porcentaje del total (%)<input id="n2" inputmode="decimal" placeholder="15" value="' + (c ? c.peso : '') + '"></label><label>Nota (vacía si aún no la tienes)<input id="n3" inputmode="decimal" placeholder="3,5" value="' + (c && c.nota != null ? String(c.nota).replace('.', ',') : '') + '"></label><div class="acc">' + (c ? '<button class="sec" id="bn">Borrar</button>' : '') + '<button class="sec" id="cerrar2">Cancelar</button><button class="pri" id="gn">Guardar</button></div>';
    hoja2.hidden = false;
  }
  /* ---------- Pomodoro ---------- */
  function pDur(m) { return Math.max(1, +(m === 'work' ? S.pomo.work : m === 'brk' ? S.pomo.brk : S.pomo.lbrk) || 25) * 60; }
  function pFmt(s) { s = Math.max(0, Math.round(s)); return p2(Math.floor(s / 60)) + ':' + p2(s % 60); }
  function pHoy() { return S.pomo.log.filter(function (x) { return x.f === hoy(); }); }
  function pCancelNotif() {
    var ln = LN(); if (!ln) return;
    ln.cancel({ notifications: [{ id: 88888 }] }).catch(function () {});
  }
  function pSchedNotif(ms) {
    var ln = LN(); if (!ln || !S.avisos) return;
    permiso(ln, true).then(function (p) {
      if (p.display !== 'granted') return;
      return canales(ln).then(function () {
        var title = pMode === 'work' ? '¡Pomodoro completado!' : '¡Descanso terminado!';
        var tk = S.tareas.filter(function (t) { return t.id === pTaskId; })[0];
        var body = pMode === 'work' ? (tk ? 'Bien hecho con «' + tk.titulo + '». Hora de descansar.' : 'Hora de tomar un descanso.') : 'Volvamos a enfocarnos.';
        return ln.schedule({ notifications: [{ id: 88888, title: title, body: body, channelId: 'tono-' + S.tono, smallIcon: 'ic_stat_charizard', schedule: { at: new Date(ms), allowWhileIdle: true } }] });
      });
    }).catch(function () {});
  }
  function pSetMode(m, keepRun) {
    if (!keepRun) pStop(false);
    pMode = m; pRem = pDur(m);
    if (tab === 'pomo') pintar();
  }
  function pStop(reset) {
    pRun = false; pEnd = 0; clearInterval(pTick); pTick = null; pCancelNotif();
    if (reset) pRem = pDur(pMode);
  }
  function pFinish() {
    pStop(false);
    try { if (navigator.vibrate) navigator.vibrate([120, 80, 120]); } catch (e) {}
    if (pMode === 'work') {
      S.pomo.total += 1;
      S.pomo.log.push({ f: hoy(), min: S.pomo.work, tid: pTaskId || '' });
      if (S.pomo.log.length > 400) S.pomo.log = S.pomo.log.slice(-400);
      guardar();
      var next = pCycle >= 4 ? 'lbrk' : 'brk';
      pCycle = pCycle >= 4 ? 1 : pCycle + 1;
      aviso('¡Sesión completada! Toca descansar.');
      pMode = next; pRem = pDur(next);
      if (S.pomo.autoBrk) pStart();
    } else {
      aviso('Descanso terminado. ¡A darle!');
      pMode = 'work'; pRem = pDur('work');
    }
    if (tab === 'pomo') pintar();
  }
  function pUpdateDom() {
    if (tab !== 'pomo') return;
    var rem = pRun ? Math.max(0, Math.ceil((pEnd - Date.now()) / 1000)) : pRem;
    var total = pDur(pMode), circ = 2 * Math.PI * 98;
    var tm = $('pomo-time'), ring = $('pomo-prog');
    if (tm) tm.textContent = pFmt(rem);
    if (ring) ring.style.strokeDashoffset = (circ * (1 - Math.max(0, Math.min(1, rem / total)))).toFixed(2);
  }
  function pStart() {
    if (pRun) return;
    if (pRem <= 0) pRem = pDur(pMode);
    pRun = true; pEnd = Date.now() + pRem * 1000;
    pSchedNotif(pEnd);
    clearInterval(pTick);
    pTick = setInterval(function () {
      if (!pRun) return;
      var rem = Math.ceil((pEnd - Date.now()) / 1000);
      if (rem <= 0) pFinish();
      else { pRem = rem; pUpdateDom(); }
    }, 500);
    if (tab === 'pomo') pintar();
  }
  function vPomo() {
    var rem = pRun ? Math.max(0, Math.ceil((pEnd - Date.now()) / 1000)) : pRem;
    var total = pDur(pMode), circ = 2 * Math.PI * 98, off = (circ * (1 - Math.max(0, Math.min(1, rem / total)))).toFixed(2);
    var pend = tars().filter(function (t) { return !t.hecha; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
    if (pTaskId && !pend.some(function (t) { return t.id === pTaskId; })) pTaskId = '';
    var sp = pMode === 'work' ? (pRun ? 10034 : 6) : 4;
    if (pMode === 'work' && S.mega === 'y' && pRun) sp = 10035;
    var hoyL = pHoy(), minHoy = hoyL.reduce(function (a, x) { return a + (x.min || 0); }, 0);
    var lbl = pMode === 'work' ? (pRun ? 'Enfocado…' : 'Listo para enfocar') : pMode === 'brk' ? 'Descanso corto' : 'Descanso largo';
    var h = '<div class="sub">' + [['work', 'Enfoque'], ['brk', 'Corto ' + S.pomo.brk + 'm'], ['lbrk', 'Largo ' + S.pomo.lbrk + 'm']].map(function (x) {
      return '<button data-pmode="' + x[0] + '" class="' + (pMode === x[0] ? 'on' : '') + '">' + x[1] + '</button>';
    }).join('') + '</div>';
    h += '<div class="pomo-wrap"><div class="pomo-ring' + (pMode !== 'work' ? ' brk' : '') + '"><svg viewBox="0 0 224 224"><circle class="track" cx="112" cy="112" r="98"/><circle id="pomo-prog" class="prog" cx="112" cy="112" r="98" stroke-dasharray="' + circ.toFixed(2) + '" stroke-dashoffset="' + off + '"/></svg><div class="pomo-center"><img src="' + img(sp) + '" alt="Charizard"><div id="pomo-time" class="pomo-time">' + pFmt(rem) + '</div><div class="pomo-lbl">' + lbl + '</div></div></div>';
    h += '<div class="pomo-dots" title="Ciclo de 4 sesiones">' + [1, 2, 3, 4].map(function (k) { return '<i class="' + (k < pCycle || (k === pCycle && pMode === 'work' && pRun) ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    h += '<div class="btns" style="justify-content:center;margin-top:4px"><button class="pri" id="pomo-tog" style="min-width:130px">' + (pRun ? 'Pausar' : 'Iniciar') + '</button><button class="sec" id="pomo-rst">Reiniciar</button><button class="sec" id="pomo-skp">Saltar</button></div></div>';
    h += '<div class="cobro" style="margin-top:14px"><label>Tarea vinculada (opcional)<select id="pomo-task"><option value="">Sin tarea vinculada</option>' + pend.map(function (t) { return '<option value="' + t.id + '"' + (t.id === pTaskId ? ' selected' : '') + '>' + esc(t.materia) + ' · ' + esc(t.titulo) + '</option>'; }).join('') + '</select></label></div>';
    h += '<div class="pomo-stats"><div class="pomo-stat"><b>' + hoyL.length + '</b><small>Sesiones hoy</small></div><div class="pomo-stat"><b>' + minHoy + ' min</b><small>Enfoque hoy</small></div></div>';
    var days7 = [], maxM = 25;
    for (var k7 = 6; k7 >= 0; k7--) {
      var f7 = addDias(hoy(), -k7);
      var m7 = S.pomo.log.filter(function (x) { return x.f === f7; }).reduce(function (a, x) { return a + (x.min || 0); }, 0);
      if (m7 > maxM) maxM = m7;
      var pd = f7.split('-'), lbl7 = DIAS[(new Date(+pd[0], +pd[1] - 1, +pd[2]).getDay() + 6) % 7].slice(0, 1);
      days7.push({ l: lbl7, m: m7, hoy: k7 === 0 });
    }
    var bars7 = days7.map(function (d7, idx) {
      var bh = d7.m > 0 ? Math.max(8, Math.round((d7.m / maxM) * 74)) : 3;
      var x = 10 + idx * 40, y = 84 - bh;
      return '<rect x="' + x + '" y="' + y + '" width="26" height="' + bh + '" rx="6" fill="' + (d7.m > 0 ? 'var(--accent)' : 'var(--linea)') + '" opacity="' + (d7.hoy ? '1' : '0.72') + '"/><text x="' + (x + 13) + '" y="99" text-anchor="middle" fill="var(--suave)" font-size="10">' + d7.l + '</text>' + (d7.m > 0 ? '<text x="' + (x + 13) + '" y="' + (y - 4) + '" text-anchor="middle" fill="var(--texto)" font-size="9">' + d7.m + '</text>' : '');
    }).join('');
    h += '<div class="cobro" style="margin-top:12px"><small class="suave" style="font-weight:600">Enfoque últimos 7 días (min)</small><svg viewBox="0 0 286 106" style="width:100%;height:106px;display:block;margin-top:6px">' + bars7 + '</svg></div>';
    h += '<p class="nota" style="text-align:center;margin-top:10px">Total histórico: ' + S.pomo.total + (S.pomo.total === 1 ? ' sesión' : ' sesiones') + ' · Ajusta los tiempos en Ajustes › Pomodoro.</p>';
    return h;
  }

  function atras() { return '<button class="atras" data-aj="">‹ Ajustes</button>'; }
  function vAjustes() {
    if (!aj) {
      var f = function (k, t, sub) { return '<button class="menu" data-aj="' + k + '"><span><b>' + t + '</b><small>' + sub + '</small></span><i>›</i></button>'; };
      return f('sem', 'Semestre', esc(sem().nombre) + ' · ' + materias().length + ' materias') + f('cla', 'Clases', cls().length + ' clases en este semestre') + f('not', 'Notas', 'Final ' + S.nc.final + ' % · aprobar con ' + f2(S.nc.min)) + f('pom', 'Pomodoro', S.pomo.work + '/' + S.pomo.brk + '/' + S.pomo.lbrk + ' min') + f('mas', 'Mascota', (S.mega === 'y' ? 'Mega Charizard Y' : 'Mega Charizard X') + (S.shiny ? ' · shiny' : '')) + f('avi', 'Avisos', S.avisos ? 'Activados · 12:00' : 'Desactivados') + f('cop', 'Copia de seguridad', 'Guardar o restaurar tus datos');
    }
    var h = atras();
    if (aj === 'sem') {
      h += '<label>Semestre activo<select id="semsel">' + S.sems.map(function (s) { return '<option value="' + s.id + '"' + (s.id === S.sem ? ' selected' : '') + '>' + esc(s.nombre) + '</option>'; }).join('') + '</select></label>';
      h += '<label>Nombre del semestre activo<input id="semren" value="' + esc(sem().nombre) + '"></label>';
      h += '<h2>Crear semestre nuevo</h2><div class="grid" style="grid-template-columns:1.6fr 1fr"><input id="semnew" placeholder="Octavo semestre"><button class="pri" id="semadd">Crear</button></div><p class="nota">Cada semestre guarda su propio horario y sus tareas. Al crear uno nuevo empieza en blanco y el anterior queda guardado.</p>';
      h += '<h2>Materias de este semestre</h2>';
      var ms = materias(); if (!ms.length) h += '<p class="vacio">Aún no hay materias. Se crean al agregar clases.</p>';
      ms.forEach(function (m) { var n = cls().filter(function (c) { return c.materia === m; }).length; h += '<div class="fila"><span>' + chip(m) + '</span><span class="suave">' + n + (n === 1 ? ' clase' : ' clases') + '</span></div>'; });
    } else if (aj === 'cla') {
      var ec = S.clases.filter(function (c) { return c.id === edC; })[0] || {}, cl = cls().sort(function (a, b) { return a.dia - b.dia || (a.ini < b.ini ? -1 : 1); }), ss = ec.sem || S.sem;
      h += '<h2>Clases de ' + esc(sem().nombre) + '</h2>';
      if (!cl.length) h += '<p class="vacio">Sin clases todavía.</p><div class="btns"><button class="sec" id="seed">Cargar mi horario del período 20271</button></div>';
      cl.forEach(function (c) { h += '<div class="mov" data-edit="' + c.id + '"><div class="cl" style="border-color:' + color(c.materia) + '"><p>' + esc(c.materia) + '</p><small class="suave">' + DIAS[c.dia] + ' ' + c.ini + ' – ' + c.fin + (c.salon ? ' · ' + esc(c.salon) : '') + '</small></div><button class="x" data-delc="' + c.id + '" aria-label="Borrar">×</button></div>'; });
      h += '<h2 id="fh">' + (ec.id ? 'Editar clase' : 'Agregar clase') + '</h2>' + (ec.id ? '' : '<p class="nota">Toca una clase de la lista para editarla. Si eliges una materia que ya existe, se llenan solas la hora, el salón, el profesor y el grupo.</p>');
      h += '<label>Semestre<select id="csem">' + S.sems.map(function (s) { return '<option value="' + s.id + '"' + (s.id === ss ? ' selected' : '') + '>' + esc(s.nombre) + '</option>'; }).join('') + '</select></label>';
      h += '<label>Materia<input id="cm" list="lm" placeholder="Cálculo" value="' + esc(ec.materia || '') + '"></label><datalist id="lm">' + materias().map(function (m) { return '<option value="' + esc(m) + '">'; }).join('') + '</datalist>';
      h += '<label>Día<select id="cd">' + DIAS.map(function (d, i) { return '<option value="' + i + '"' + (ec.dia === i ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>';
      h += '<div class="grid" style="grid-template-columns:1fr 1fr"><label>Inicio<input id="ci" type="time" value="' + (ec.ini || '07:00') + '"></label><label>Fin<input id="cf" type="time" value="' + (ec.fin || '09:00') + '"></label></div>';
      h += '<label>Salón (opcional)<input id="cs" value="' + esc(ec.salon || '') + '"></label><label>Profesor (opcional)<input id="cp" value="' + esc(ec.prof || '') + '"></label><label>Grupo (opcional)<input id="cg" value="' + esc(ec.grupo || '') + '"></label>';
      h += '<div class="btns"><button class="pri" id="addc">' + (ec.id ? 'Guardar cambios' : 'Agregar clase') + '</button>' + (ec.id ? '<button class="sec" id="cancelc">Cancelar</button>' : '') + '</div>';
    } else if (aj === 'not') {
      h += '<div class="grid" style="grid-template-columns:1fr 1fr 1fr"><label>Examen final (%)<input data-nc="final" inputmode="decimal" value="' + S.nc.final + '"></label><label>Para aprobar<input data-nc="min" inputmode="decimal" value="' + String(S.nc.min).replace('.', ',') + '"></label><label>Nota máxima<input data-nc="max" inputmode="decimal" value="' + String(S.nc.max).replace('.', ',') + '"></label></div><p class="nota">El resto del porcentaje (' + (100 - S.nc.final) + ' %) es lo que sumas con tus parciales, trabajos y demás. Estos valores aplican a todas las materias.</p>';
    } else if (aj === 'pom') {
      h += '<div class="grid" style="grid-template-columns:1fr 1fr 1fr"><label>Enfoque (min)<input data-pm="work" inputmode="numeric" value="' + S.pomo.work + '"></label><label>Descanso corto<input data-pm="brk" inputmode="numeric" value="' + S.pomo.brk + '"></label><label>Descanso largo<input data-pm="lbrk" inputmode="numeric" value="' + S.pomo.lbrk + '"></label></div>';
      h += '<label class="chk"><input type="checkbox" id="pauto"' + (S.pomo.autoBrk ? ' checked' : '') + '> Iniciar descanso automáticamente</label>';
      h += '<p class="nota">Recibirás una notificación cuando termine el temporizador, incluso si minimizas la app (si tienes los avisos activados).</p>';
    } else if (aj === 'mas') {
      h += '<label class="chk"><input type="checkbox" id="shiny"' + (S.shiny ? ' checked' : '') + '> Versión shiny</label><label>Megaevolución de Charizard<select id="mega"><option value="x"' + (S.mega === 'x' ? ' selected' : '') + '>Mega Charizard X</option><option value="y"' + (S.mega === 'y' ? ' selected' : '') + '>Mega Charizard Y</option></select></label>';
      h += '<h2>Cambio de mascota según tus pendientes</h2><div class="grid" style="grid-template-columns:1fr 1fr"><label>Charizard hasta<input data-um="a" inputmode="numeric" value="' + S.umb.a + '"></label><label>Charmeleon hasta<input data-um="b" inputmode="numeric" value="' + S.umb.b + '"></label></div>';
      h += '<p class="nota">Con 0 pendientes sale la Mega. Con 1 a ' + S.umb.a + ' sale Charizard, con ' + (S.umb.a + 1) + ' a ' + S.umb.b + ' Charmeleon y con más de ' + S.umb.b + ' Charmander.</p>';
    } else if (aj === 'avi') {
      h += '<label class="chk"><input type="checkbox" id="avisos"' + (S.avisos ? ' checked' : '') + '> Activar avisos de entregas y parciales</label>';
      h += '<h2>Días de aviso antes de la fecha</h2><div class="grid" style="grid-template-columns:1fr 1fr">' + [['alta', 'Dificultad alta'], ['media', 'Dificultad media'], ['baja', 'Dificultad baja'], ['parcial', 'Parcial']].map(function (k) { return '<label>' + k[1] + '<input data-dd="' + k[0] + '" inputmode="numeric" value="' + S.dias[k[0]] + '"></label>'; }).join('') + '</div><p class="nota">Los avisos llegan a las 12:00 del día que corresponda (o un día antes / el mismo día si falta menos).</p>';
      h += '<label>Tono del aviso<select id="tono">' + Object.keys(TONOS).map(function (k) { return '<option value="' + k + '"' + (S.tono === k ? ' selected' : '') + '>' + TONOS[k] + '</option>'; }).join('') + '</select></label><div class="btns"><button class="sec" id="probar">Probar aviso</button></div>';
    } else {
      h += '<p class="nota">Tus datos viven solo en este celular. Exporta un archivo .json o copia el texto de respaldo.</p><div class="btns"><button class="sec" id="descargar">Descargar .json</button><button class="sec" id="importar">Importar .json</button><button class="sec" id="copiar">Copiar texto</button><button class="sec" id="restaurar">Pegar texto</button></div>';
    }
    return h;
  }
  function pintar() {
    document.querySelectorAll('.tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === tab); });
    $('titulo').textContent = tab === 'ajustes' && aj ? AJ[aj] : { tareas: 'Tareas', cal: 'Calendario', horario: 'Horario', notas: 'Notas', pomo: 'Pomodoro', ajustes: 'Ajustes' }[tab];
    $('mas').hidden = tab === 'horario' || tab === 'ajustes' || tab === 'notas' || tab === 'pomo';
    var y = window.scrollY;
    $('vista').innerHTML = { tareas: vTareas, cal: vCal, horario: vHorario, notas: vNotas, pomo: vPomo, ajustes: vAjustes }[tab]();
    window.scrollTo(0, y);
  }

  /* ---------- Avisos (todos los semestres + respaldo si ya pasó la ventana) ---------- */
  function LN() { var C = window.Capacitor; return C && C.Plugins && C.Plugins.LocalNotifications; }
  function avisos() {
    var out = [], ahora = new Date();
    S.tareas.forEach(function (t) {
      if (t.hecha) return;
      var n = t.tipo === 'parcial' ? S.dias.parcial : S.dias[t.dif], p = t.fecha.split('-');
      var at = new Date(+p[0], +p[1] - 1, +p[2] - n, 12, 0, 0);
      if (at <= ahora) at = new Date(+p[0], +p[1] - 1, +p[2] - 1, 12, 0, 0);
      if (at <= ahora) at = new Date(+p[0], +p[1] - 1, +p[2], 8, 0, 0);
      if (at <= ahora) return;
      var dReal = Math.round((new Date(+p[0], +p[1] - 1, +p[2]) - new Date(at.getFullYear(), at.getMonth(), at.getDate())) / 864e5);
      out.push({ at: at, t: (t.tipo === 'parcial' ? 'Parcial' : 'Entrega') + ' ' + (dReal === 0 ? 'hoy' : dReal === 1 ? 'mañana' : 'en ' + dReal + ' días') + ': ' + t.materia, b: t.titulo + ' · ' + larga(t.fecha) });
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
          var ids = (pe.notifications || []).filter(function (n) { return n.id !== 99999 && n.id !== 88888; }).map(function (n) { return { id: n.id }; });
          return ids.length ? ln.cancel({ notifications: ids }) : null;
        }).then(function () {
          if (!S.avisos || p.display !== 'granted') return null;
          var l = avisos(); if (!l.length) return null;
          return canales(ln).then(function () {
            return ln.schedule({ notifications: l.map(function (a, i) { return { id: i + 1, title: a.t, body: a.b, channelId: 'tono-' + S.tono, smallIcon: 'ic_stat_charizard', schedule: { at: a.at, allowWhileIdle: true } }; }) });
          });
        });
      });
    }).catch(function () {});
    return cola;
  }
  function probar() {
    var ln = LN();
    if (!ln) { aviso('El aviso de prueba solo funciona en la app instalada.'); return; }
    permiso(ln, true).then(function (p) {
      if (p.display !== 'granted') { aviso('Activa notificaciones en los ajustes del celular.'); return; }
      return canales(ln).then(function () {
        return ln.schedule({ notifications: [{ id: 99999, title: 'Tareas Charizard', body: 'Así sonará tu aviso.', channelId: 'tono-' + S.tono, smallIcon: 'ic_stat_charizard', schedule: { at: new Date(Date.now() + 5000), allowWhileIdle: true } }] });
      }).then(function () { aviso('Aviso enviado: llega en 5 segundos.'); });
    }).catch(function () { aviso('No se pudo programar el aviso de prueba.'); });
  }

  function importarTexto(t) {
    try {
      if (String(t || '').length > 500000) throw 0;
      var o = JSON.parse(t);
      if (!o || typeof o !== 'object' || !Array.isArray(o.tareas)) throw 0;
      localStorage.setItem(K, JSON.stringify(o));
      S = cargar();
      cambio();
      aviso('Copia restaurada');
    } catch (x) { aviso('Ese archivo o texto no es una copia válida.'); }
  }

  /* ---------- Eventos ---------- */
  document.querySelector('.tabs').addEventListener('click', function (e) { if (e.target.dataset.t) { tab = e.target.dataset.t; edC = null; aj = null; nm = null; pintar(); window.scrollTo(0, 0); } });
  $('eng').onclick = function () { tab = 'ajustes'; aj = null; edC = null; pintar(); window.scrollTo(0, 0); };
  var hoja2 = $('hoja2');
  hoja2.addEventListener('click', function (e) {
    var i = e.target.id;
    if (e.target === hoja2 || i === 'cerrar2') hoja2.hidden = true;
    else if (i === 'grest') { var txt = $('rtxt').value.trim(); hoja2.hidden = true; if (txt) importarTexto(txt); }
    else if (i === 'gn') {
      var nom = $('n1').value.trim(), peso = nnum($('n2').value), nota = $('n3').value.trim() === '' ? null : nnum($('n3').value);
      if (!nom || peso == null || peso <= 0 || peso > 100) { aviso('Escribe el nombre y un porcentaje entre 0 y 100.'); return; }
      if ($('n3').value.trim() !== '' && (nota == null || nota < 0 || nota > S.nc.max)) { aviso('La nota debe estar entre 0 y ' + f2(S.nc.max) + '.'); return; }
      var L = comps(nm).slice(), c = L.filter(function (x) { return x.id === nedit; })[0];
      if (c) { c.nombre = nom; c.peso = peso; c.nota = nota; } else L.push({ id: id(), nombre: nom, peso: peso, nota: nota });
      S.notas[nkey(nm)] = L; hoja2.hidden = true; guardar(); pintar();
    }
    else if (i === 'bn') { S.notas[nkey(nm)] = comps(nm).filter(function (x) { return x.id !== nedit; }); hoja2.hidden = true; guardar(); pintar(); }
  });
  $('vista').addEventListener('click', function (e) {
    var d = e.target.dataset, i = e.target.id, bl = e.target.closest && e.target.closest('[data-blq]'), ed = e.target.closest && e.target.closest('[data-edit]'), ma = e.target.closest && e.target.closest('[data-aj]');
    if (e.target.closest && e.target.closest('[data-nm]')) { nm = e.target.closest('[data-nm]').dataset.nm; pintar(); window.scrollTo(0, 0); }
    else if (i === 'nback') { nm = null; pintar(); }
    else if (i === 'nadd') abrirN();
    else if (e.target.closest && e.target.closest('[data-nedit]')) abrirN(e.target.closest('[data-nedit]').dataset.nedit);
    else if (ma) { aj = ma.dataset.aj || null; edC = null; pintar(); window.scrollTo(0, 0); }
    else if (bl) {
      var c0 = S.clases.filter(function (x) { return x.id === bl.dataset.blq; })[0]; if (!c0) return;
      var fl = function (k, v) { return '<div class="fila"><span class="suave">' + k + '</span><span>' + (v ? esc(v) : '<span class="suave">Sin registrar</span>') + '</span></div>'; };
      $('info').innerHTML = '<b>' + esc(c0.materia) + '</b><p class="suave">' + DIAS[c0.dia] + ' · ' + c0.ini + ' – ' + c0.fin + '</p>' + fl('Salón', c0.salon) + fl('Grupo', c0.grupo) + fl('Profesor', c0.prof) + '<div class="acc"><button class="sec" id="cerrar2">Cerrar</button></div>';
      hoja2.hidden = false;
    }
    else if (d.m) { ver = addM(ver, +d.m); pintar(); }
    else if (d.pmode) { pSetMode(d.pmode, false); }
    else if (i === 'pomo-tog') { if (pRun) { pRem = Math.max(0, Math.ceil((pEnd - Date.now()) / 1000)); pStop(false); pintar(); } else pStart(); }
    else if (i === 'pomo-rst') { pStop(true); pintar(); }
    else if (i === 'pomo-skp') { pStop(false); pMode = pMode === 'work' ? (pCycle >= 4 ? 'lbrk' : 'brk') : 'work'; pRem = pDur(pMode); pintar(); }
    else if (d.ftar) { fTar = d.ftar; pintar(); }
    else if (d.foco) { pTaskId = d.foco; tab = 'pomo'; pintar(); window.scrollTo(0, 0); }
    else if (d.dia) { sel = d.dia; pintar(); }
    else if (i === 'add-sel') { abrirTarea(null, sel); }
    else if (i === 'nsim-clr') { simNotas = {}; pintar(); }
    else if (i === 'copiar-pend') {
      var lst = tars().filter(function (t) { return !t.hecha; }).sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1; });
      var txt = 'Pendientes (' + sem().nombre + '):\n' + lst.map(function (t) { return '• [' + t.materia + '] ' + t.titulo + ' — ' + t.fecha; }).join('\n');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { aviso('Lista copiada'); }, function () { prompt('Copia tu lista:', txt); });
    }
    else if (e.target.closest && e.target.closest('[data-subt]')) {
      var sp2 = e.target.closest('[data-subt]').dataset.subt.split(':');
      var ts = S.tareas.filter(function (t) { return t.id === sp2[0]; })[0];
      if (ts && ts.subs && ts.subs[+sp2[1]]) { ts.subs[+sp2[1]].ok = !ts.subs[+sp2[1]].ok; guardar(); pintar(); }
    }
    else if (d.posp) {
      var tp = S.tareas.filter(function (t) { return t.id === d.posp; })[0];
      if (tp) { tp.fecha = addDias(tp.fecha < hoy() ? hoy() : tp.fecha, 1); cambio(); aviso('Movida a ' + larga(tp.fecha)); }
    }
    else if (d.hecha) { S.tareas.forEach(function (t) { if (t.id === d.hecha) t.hecha = true; }); cambio(); }
    else if (e.target.closest && e.target.closest('[data-reab]')) {
      var rid = e.target.closest('[data-reab]').dataset.reab;
      S.tareas.forEach(function (t) { if (t.id === rid) t.hecha = false; }); cambio(); aviso('Tarea reactivada');
    }
    else if (d.et) {
      var tx = S.tareas.filter(function (t) { return t.id === d.et; })[0];
      if (tx) abrirTarea(tx, null);
    }
    else if (d.del) {
      var t0 = S.tareas.filter(function (t) { return t.id === d.del; })[0];
      if (t0) { S.tareas = S.tareas.filter(function (t) { return t !== t0; }); cambio(); aviso('Tarea quitada', function () { S.tareas.push(t0); }); }
    }
    else if (d.delc) {
      var cdel = S.clases.filter(function (c) { return c.id === d.delc; })[0];
      if (cdel) { S.clases = S.clases.filter(function (c) { return c !== cdel; }); edC = null; cambio(); aviso('Clase borrada', function () { S.clases.push(cdel); }); }
    }
    else if (i === 'cancelc') { edC = null; pintar(); }
    else if (i === 'addc') {
      var m = $('cm').value.trim(), ini = $('ci').value, fin = $('cf').value;
      if (!m || !ini || !fin) { aviso('Escribe la materia y las horas de inicio y fin.'); return; }
      if (fin <= ini) { aviso('La hora de fin debe ser después de la de inicio.'); return; }
      var datos = { materia: m, dia: +$('cd').value, ini: ini, fin: fin, salon: $('cs').value.trim(), prof: $('cp').value.trim(), grupo: $('cg').value.trim(), sem: $('csem').value }, ec2 = S.clases.filter(function (c) { return c.id === edC; })[0];
      if (ec2) {
        var viejo = ec2.materia, semV = ec2.sem; Object.keys(datos).forEach(function (k) { ec2[k] = datos[k]; });
        if ((viejo !== m || semV !== datos.sem) && !S.clases.some(function (c) { return c.sem === semV && c.materia === viejo; })) {
          S.tareas.forEach(function (t) { if (t.sem === semV && t.materia === viejo) { t.materia = m; t.sem = datos.sem; } });
          var ko = semV + '|' + viejo, kn = datos.sem + '|' + m; if (S.notas[ko] && !S.notas[kn]) { S.notas[kn] = S.notas[ko]; delete S.notas[ko]; }
        }
      } else { datos.id = id(); S.clases.push(datos); }
      edC = null; cambio();
      if (datos.sem !== S.sem) aviso('Guardada en ' + S.sems.filter(function (s) { return s.id === datos.sem; })[0].nombre);
    }
    else if (i === 'semadd') { var nn = $('semnew').value.trim() || 'Semestre ' + (S.sems.length + 1), ns = { id: id(), nombre: nn }; S.sems.push(ns); S.sem = ns.id; edC = null; cambio(); }
    else if (i === 'seed') { SEED.forEach(function (r) { S.clases.push({ id: id(), sem: S.sem, materia: r[0], dia: r[1], ini: r[2], fin: r[3], salon: r[4], grupo: r[5], prof: '' }); }); cambio(); }
    else if (i === 'probar') probar();
    else if (i === 'descargar') {
      var blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'tareas-charizard-' + hoy() + '.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
      aviso('Archivo descargado');
    }
    else if (i === 'importar') { $('file-in').value = ''; $('file-in').click(); }
    else if (i === 'copiar') { var j = JSON.stringify(S); (navigator.clipboard ? navigator.clipboard.writeText(j) : Promise.reject()).then(function () { aviso('Copia lista en el portapapeles'); }, function () { prompt('Copia este texto:', j); }); }
    else if (i === 'restaurar') {
      $('info').innerHTML = '<b>Restaurar copia de seguridad</b><label>Pega aquí el texto de tu copia<input id="rtxt" placeholder="{...}"></label><div class="acc"><button class="sec" id="cerrar2">Cancelar</button><button class="pri" id="grest">Restaurar</button></div>';
      hoja2.hidden = false;
    }
    else if (ed && tab === 'ajustes') { edC = ed.dataset.edit; pintar(); $('fh').scrollIntoView(); }
  });
  $('file-in').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var rd = new FileReader(); rd.onload = function () { importarTexto(rd.result); }; rd.readAsText(f);
  });
  $('vista').addEventListener('input', function (e) {
    if (e.target.dataset && e.target.dataset.sim) {
      var sid = e.target.dataset.sim, v = e.target.value.trim() === '' ? null : nnum(e.target.value);
      if (v != null && v >= 0 && v <= S.nc.max) simNotas[sid] = v; else delete simNotas[sid];
      var focused = sid;
      pintar();
      var el = document.querySelector('[data-sim="' + focused + '"]');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      return;
    }
    if (e.target.id !== 'cm' || edC) return;
    var l = S.clases.filter(function (c) { return c.sem === $('csem').value && c.materia === e.target.value; });
    if (l.length) { var c = l[l.length - 1]; $('ci').value = c.ini; $('cf').value = c.fin; $('cs').value = c.salon || ''; $('cp').value = c.prof || ''; $('cg').value = c.grupo || ''; }
  });
  $('vista').addEventListener('change', function (e) {
    var t = e.target, i = t.id;
    if (t.dataset.nc) {
      var v3 = nnum(t.value), k = t.dataset.nc;
      if (v3 != null) { if (k === 'final') S.nc.final = Math.min(99, Math.max(1, v3)); else if (k === 'max') S.nc.max = Math.max(1, v3); else S.nc.min = Math.max(0, v3); if (S.nc.min > S.nc.max) S.nc.min = S.nc.max; }
      guardar(); pintar();
    }
    else if (t.dataset.dd) { var v = Math.round(parseFloat(String(t.value).replace(',', '.'))); S.dias[t.dataset.dd] = isNaN(v) ? 0 : Math.max(0, Math.min(60, v)); t.value = S.dias[t.dataset.dd]; guardar(); programar(); }
    else if (i === 'avisos') { S.avisos = t.checked; guardar(); programar(); }
    else if (i === 'pomo-task') { pTaskId = t.value; }
    else if (i === 'pauto') { S.pomo.autoBrk = t.checked; guardar(); }
    else if (t.dataset.pm) {
      var vp = Math.max(1, Math.min(180, Math.round(parseFloat(t.value)) || 1));
      S.pomo[t.dataset.pm] = vp; t.value = vp;
      if (!pRun && pMode === t.dataset.pm) pRem = vp * 60;
      guardar();
    }
    else if (i === 'tono') { S.tono = t.value; guardar(); programar(); }
    else if (i === 'shiny') { S.shiny = t.checked; guardar(); }
    else if (t.dataset.um) {
      var v2 = Math.max(1, Math.round(parseFloat(t.value)) || 1);
      if (t.dataset.um === 'a') { S.umb.a = v2; if (S.umb.b <= v2) S.umb.b = v2 + 1; } else S.umb.b = Math.max(S.umb.a + 1, v2);
      guardar(); pintar();
    }
    else if (i === 'mega') { S.mega = t.value === 'y' ? 'y' : 'x'; guardar(); }
    else if (i === 'semsel') { S.sem = t.value; edC = null; cambio(); }
    else if (i === 'semren') { var nm2 = t.value.trim(); if (nm2) { sem().nombre = nm2; guardar(); pintar(); } }
  });
  var hoja = $('hoja'), form = $('form'), editTarId = null;
  function tipoSel() { $('ldif').hidden = form.tipo.value === 'parcial'; }
  $('tipo').addEventListener('change', tipoSel);
  function abrirTarea(tx, fechaPre) {
    var ms = materias();
    if (!ms.length) { aviso('Primero agrega tus clases en Ajustes › Clases.'); tab = 'ajustes'; aj = 'cla'; pintar(); return; }
    form.reset();
    $('mat').innerHTML = ms.map(function (m) { return '<option>' + esc(m) + '</option>'; }).join('');
    if (tx) {
      editTarId = tx.id;
      form.tipo.value = tx.tipo;
      $('ttl').value = tx.titulo;
      $('mat').value = tx.materia;
      $('fecha').value = tx.fecha;
      $('dif').value = tx.dif || 'media';
      $('tnota').value = tx.nota || '';
      $('tsubs').value = (tx.subs || []).map(function (s) { return s.t; }).join(', ');
    } else {
      editTarId = null;
      $('fecha').value = fechaPre || hoy();
    }
    tipoSel();
    hoja.hidden = false;
  }
  $('mas').onclick = function () { abrirTarea(null, null); };
  $('cancelar').onclick = function () { editTarId = null; hoja.hidden = true; };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var tipo = form.tipo.value, f = $('fecha').value, ttl = $('ttl').value.trim(), nota = $('tnota').value.trim();
    var rawSubs = $('tsubs').value.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    if (!ttl || !f) return;
    if (editTarId) {
      var tx = S.tareas.filter(function (t) { return t.id === editTarId; })[0];
      if (tx) {
        var oldMap = {}; (tx.subs || []).forEach(function (s) { oldMap[s.t] = s.ok; });
        tx.tipo = tipo; tx.titulo = ttl; tx.materia = $('mat').value; tx.fecha = f; tx.dif = tipo === 'parcial' ? '' : $('dif').value; tx.nota = nota;
        tx.subs = rawSubs.map(function (t) { return { t: t, ok: !!oldMap[t] }; });
      }
      editTarId = null;
    } else {
      S.tareas.push({ id: id(), sem: S.sem, titulo: ttl, materia: $('mat').value, fecha: f, tipo: tipo, dif: tipo === 'parcial' ? '' : $('dif').value, nota: nota, subs: rawSubs.map(function (t) { return { t: t, ok: false }; }), hecha: false });
    }
    sel = f; ver = f.slice(0, 7); hoja.hidden = true; cambio();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { editTarId = null; hoja.hidden = true; hoja2.hidden = true; } });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      if (pRun) {
        var rLeft = Math.ceil((pEnd - Date.now()) / 1000);
        if (rLeft <= 0) pFinish();
        else { pRem = rLeft; pUpdateDom(); }
      }
      if (hoja.hidden && hoja2.hidden && tab !== 'ajustes') pintar();
      programar();
    }
  });
  guardar(); pintar(); programar();
})();
