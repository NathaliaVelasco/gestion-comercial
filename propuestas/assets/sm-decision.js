/* "¿Cómo seguimos?" — aceptar, pedir ajustes o marcar la propuesta como no aprobada.
   Las tres opciones se envían de inmediato a Make (escenario "Simoné · A4 Respuestas de propuestas"),
   que registra la respuesta, avisa a experienciasimone@gmail.com y proyectos@experienciasimone.com
   y le envía una copia al cliente. Si Make no responde, se usa el envío de respaldo (FormSubmit / correo).
   Además, todo se registra en el Panel comercial (PANEL): visitas, descargas del PDF y respuestas,
   y la propuesta muestra su código de cotización. Para abrir una propuesta sin contarla como visita,
   añada ?yo=1 al enlace una vez en cada navegador (el panel tiene un botón para eso). */
(function () {
  var TO = ['experienciasimone@gmail.com', 'proyectos@experienciasimone.com'];
  var MAKE = 'https://hook.us2.make.com/6iddtgjt3ujv20ibn3buf8g12x80vwr8';
  var BACKUP = 'https://formsubmit.co/' + TO[0];
  var MAX_MB = 4;
  var PANEL = 'https://propuestas.experienciasimone.com';   // dirección del panel en el hosting
  var sec = document.getElementById('decision');
  if (!sec) return;
  var NAME = sec.getAttribute('data-name') || 'la propuesta';
  var PDF = sec.getAttribute('data-pdf');
  var URL_PROP = location.origin + location.pathname.replace(/index\.html?$/, '');

  var OPTS = {
    aceptar: {
      title: 'Aceptar la propuesta',
      sub: 'Adjunte la orden de compra y complete sus datos. Nos llega de inmediato y usted recibe una copia en su correo.',
      fields: '<label>Orden de compra (PDF o imagen, máx. ' + MAX_MB + ' MB)<input name="oc_archivo" type="file" accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/*"></label>' +
        '<label>Número de orden de compra (si ya lo tiene)<input name="oc_numero"></label>' +
        '<label>Comentarios (opcional)<textarea name="detalle" style="min-height:70px"></textarea></label>',
      subject: 'Aprobación · ' + NAME,
      done: 'Gracias. Recibimos su aprobación y le enviamos una copia a su correo. Nathalia lo contactará para iniciar.'
    },
    ajustes: {
      title: 'Pedir ajustes',
      sub: 'Cuéntenos qué necesita ajustar y le enviamos una nueva versión. Su mensaje nos llega de inmediato y usted recibe una copia en su correo.',
      fields: '<fieldset class="sm-dec-checks"><legend>Tipo de ajuste</legend>' +
        '<label><input type="checkbox" data-tipo value="Logístico"> Logístico</label>' +
        '<label><input type="checkbox" data-tipo value="Presupuestal"> Presupuestal</label>' +
        '<label><input type="checkbox" data-tipo value="Metodológico"> Metodológico</label></fieldset>' +
        '<label>¿Qué necesita cambiar?<textarea name="detalle" required></textarea></label>',
      subject: 'Ajustes a la propuesta · ' + NAME,
      done: 'Gracias. Recibimos su solicitud de ajustes y le enviamos una copia a su correo. Pronto le compartimos la nueva versión.'
    },
    rechazar: {
      title: 'No aprobada',
      sub: 'Sus comentarios nos ayudan a mejorar y a hacer seguimiento. Nos llegan de inmediato y usted recibe una copia en su correo.',
      fields: '<label>Motivo principal<select name="motivo" required><option value="">Elija una opción</option>' +
        ['Precio', 'Presupuesto del cliente', 'Tiempos', 'Eligieron otro proveedor', 'Alcance o metodología', 'Proyecto aplazado', 'Otro'].map(function (m) { return '<option>' + m + '</option>'; }).join('') +
        '</select></label><label>Comentarios<textarea name="detalle" required></textarea></label>',
      subject: 'Propuesta no aprobada · ' + NAME,
      done: 'Gracias. Recibimos sus comentarios y le enviamos una copia a su correo.'
    }
  };

  sec.innerHTML =
    '<div class="sm-dec-wrap">' +
      '<p class="sm-dec-eb">Siguiente paso</p>' +
      '<h2>¿Cómo seguimos?</h2>' +
      '<p class="sm-dec-lead">Elija una opción. Su respuesta nos llega de inmediato desde aquí mismo y usted recibe una copia en su correo.</p>' +
      '<div class="sm-dec-grid">' +
        '<div class="sm-dec-opt ok"><span class="sm-dec-n">1</span><h3>Aceptar la propuesta</h3><p>Descargue la propuesta en PDF y envíenos la orden de compra para iniciar.</p>' +
          (PDF ? '<a class="sm-dec-pdf" href="' + PDF + '" download>Descargar la propuesta en PDF</a>' : '') +
          '<button type="button" class="sm-dec-btn" data-opt="aceptar">Aceptar y enviar orden de compra</button></div>' +
        '<div class="sm-dec-opt"><span class="sm-dec-n">2</span><h3>Pedir ajustes</h3><p>Cuéntenos qué ajustar por temas logísticos, presupuestales o metodológicos y le enviamos una nueva versión.</p>' +
          '<button type="button" class="sm-dec-btn" data-opt="ajustes">Solicitar ajustes</button></div>' +
        '<div class="sm-dec-opt"><span class="sm-dec-n">3</span><h3>No aprobada</h3><p>Déjenos sus comentarios sobre el motivo. Nos ayudan a mejorar y a hacer seguimiento.</p>' +
          '<button type="button" class="sm-dec-btn" data-opt="rechazar">Marcar como no aprobada</button></div>' +
      '</div>' +
    '</div>' +
    '<dialog class="sm-dec-modal" aria-labelledby="sm-dec-title"><form class="sm-dec-form" novalidate></form></dialog>' +
    '<div class="sm-dec-toast" role="status"></div>';

  var dlg = sec.querySelector('dialog');
  var form = sec.querySelector('.sm-dec-form');
  var toast = sec.querySelector('.sm-dec-toast');
  var key = null, current = null, busy = false;

  function open(k) {
    key = k; current = OPTS[k];
    form.innerHTML =
      '<button type="button" class="sm-dec-close" aria-label="Cerrar">×</button>' +
      '<h3 id="sm-dec-title">' + current.title + '</h3>' +
      '<p class="sm-dec-sub">' + current.sub + '</p>' +
      current.fields +
      '<div class="sm-dec-row"><label>Nombre<input name="nombre" autocomplete="name" required></label><label>Cargo<input name="cargo" autocomplete="organization-title"></label></div>' +
      '<div class="sm-dec-row"><label>Empresa<input name="empresa" autocomplete="organization"></label><label>Teléfono<input name="telefono" type="tel" autocomplete="tel"></label></div>' +
      '<label>Su correo (le llega una copia)<input name="email" type="email" autocomplete="email" required></label>' +
      '<p class="sm-dec-err">Complete los campos obligatorios.</p>' +
      '<div class="sm-dec-send"><div class="btns"><button type="submit" class="main">Enviar</button></div>' +
      '<p class="sm-dec-note">Llega de inmediato a experienciasimone@gmail.com y proyectos@experienciasimone.com.</p></div>';
    form.style.position = 'relative';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var first = form.querySelector('textarea, input:not([type=file])'); if (first) first.focus();
  }

  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); }

  function err(msg) { var e = form.querySelector('.sm-dec-err'); e.textContent = msg; e.style.display = 'block'; }

  function valid() {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      var bad = !el.value.trim(); el.style.borderColor = bad ? '#C0392B' : ''; if (bad) ok = false;
    });
    var mail = form.querySelector('[name=email]');
    if (mail && mail.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim())) { mail.style.borderColor = '#C0392B'; ok = false; }
    if (!ok) err('Complete los campos obligatorios.');
    else form.querySelector('.sm-dec-err').style.display = 'none';
    return ok;
  }

  function collect() {
    var d = { accion: key, propuesta: NAME, url: URL_PROP };
    ['nombre', 'cargo', 'empresa', 'telefono', 'email', 'detalle', 'oc_numero', 'motivo'].forEach(function (n) {
      var el = form.querySelector('[name="' + n + '"]'); d[n] = el ? el.value.trim() : '';
    });
    d.tipo_ajuste = [].map.call(form.querySelectorAll('[data-tipo]:checked'), function (c) { return c.value; }).join(', ');
    return d;
  }

  function readFile() {
    var inp = form.querySelector('[name="oc_archivo"]');
    var f = inp && inp.files && inp.files[0];
    if (!f) return Promise.resolve(null);
    if (f.size > MAX_MB * 1024 * 1024) return Promise.reject('El archivo supera ' + MAX_MB + ' MB. Envíelo más liviano o escríbanos al correo.');
    return new Promise(function (res, rej) {
      var r = new FileReader();
      r.onload = function () { res({ nombre: f.name, tipo: f.type || 'application/octet-stream', base64: String(r.result).split(',')[1] || '' }); };
      r.onerror = function () { rej('No pudimos leer el archivo. Intente de nuevo.'); };
      r.readAsDataURL(f);
    });
  }

  /* ---------- Panel comercial ---------- */
  var YO = false;
  try {
    if (/[?&]yo=1\b/.test(location.search)) localStorage.setItem('sm_yo', '1');
    YO = localStorage.getItem('sm_yo') === '1';
  } catch (e) {}
  function toPanel(tipo, d) {
    if (!PANEL) return;
    var body = new URLSearchParams();
    body.append('a', 'evento'); body.append('tipo', tipo); body.append('url', URL_PROP); body.append('propuesta', NAME);
    Object.keys(d || {}).forEach(function (k) { if (k !== 'oc_base64' && d[k] != null) body.append(k, d[k]); });
    try { fetch(PANEL + '/api.php', { method: 'POST', mode: 'no-cors', body: body, keepalive: true }).catch(function () {}); } catch (e) {}
  }
  if (!YO) {
    try { if (!sessionStorage.getItem('sm_v:' + URL_PROP)) { sessionStorage.setItem('sm_v:' + URL_PROP, '1'); toPanel('visto'); } } catch (e) { toPanel('visto'); }
  }
  // Código de la cotización y pregunta «¿Simoné ya es proveedor registrado?»
  if (PANEL && window.fetch) fetch(PANEL + '/api.php?a=info&url=' + encodeURIComponent(URL_PROP)).then(function (r) { return r.json(); }).then(function (i) {
    if (!i || !i.ok) return;
    var lead = sec.querySelector('.sm-dec-lead');
    var p = document.createElement('p');
    p.className = 'sm-dec-lead sm-dec-cod';
    p.innerHTML = 'Cotización N.º <b>' + i.codigo + '</b> · emitida el ' + i.fecha + ' · vigente hasta el ' + i.vence + '.';
    lead.parentNode.insertBefore(p, lead.nextSibling);
    if (!i.abierta) return;
    var box = document.createElement('div');
    box.className = 'sm-dec-prov';
    var grid = sec.querySelector('.sm-dec-grid');
    grid.parentNode.insertBefore(box, grid);
    function pintar(estado, enviado) {
      if (estado === 'enviado') {
        box.innerHTML = '<p class="sm-dec-prov-q">✓ Solicitud de registro enviada</p><p class="sm-dec-prov-t">' +
          (enviado ? 'Enviamos a <b>' + enviado + '</b> la solicitud de registro con el RUT, el certificado de Cámara de Comercio y la certificación bancaria de Simoné.'
                   : 'Recibimos el correo del área de proveedores. Nathalia les enviará hoy la solicitud de registro con nuestros documentos.') + '</p>';
        return;
      }
      if (estado === 'pedido') {
        box.innerHTML = '<p class="sm-dec-prov-q">✓ Ya enviamos la solicitud de registro al área de proveedores de su empresa.</p>' +
          '<p class="sm-dec-prov-t">Si necesitan que la enviemos a otra persona, <button type="button" class="sm-dec-link" data-prov="no">escríbanos el correo aquí</button>.</p>';
        return;
      }
      if (estado === 'no') {
        box.innerHTML = '<p class="sm-dec-prov-q">¿A quién le enviamos la solicitud de registro?</p>' +
          '<p class="sm-dec-prov-t">Escriba el correo del área de registro de proveedores (Compras). Le enviaremos directamente la solicitud con nuestro RUT, Cámara de Comercio y certificación bancaria.</p>' +
          '<form class="sm-dec-prov-f"><input name="prov_nombre" placeholder="Nombre del contacto (opcional)" autocomplete="off">' +
          '<input name="prov_email" type="email" required placeholder="correo@empresa.com">' +
          '<input name="prov_tel" type="tel" placeholder="Teléfono (opcional)">' +
          '<button type="submit">Enviar solicitud</button></form><p class="sm-dec-err">Escriba un correo válido.</p>';
        var f = box.querySelector('form'); f.querySelector('[name=prov_email]').focus();
        f.addEventListener('submit', function (ev) {
          ev.preventDefault();
          var em = f.prov_email.value.trim();
          if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { box.querySelector('.sm-dec-err').style.display = 'block'; return; }
          f.querySelector('button').disabled = true;
          enviar('no', { prov_email: em, prov_nombre: f.prov_nombre.value.trim(), prov_tel: f.prov_tel.value.trim() });
        });
        return;
      }
      if (estado === 'si') { box.innerHTML = '<p class="sm-dec-prov-q">✓ Simoné ya está registrado como proveedor en su empresa.</p>'; return; }
      box.innerHTML = '<p class="sm-dec-prov-q">¿Simoné ya está registrado como proveedor en su empresa?</p>' +
        '<div class="sm-dec-prov-b"><button type="button" data-prov="si">Sí, ya está registrado</button>' +
        '<button type="button" data-prov="no">No, necesitamos registrarlo</button>' +
        '<button type="button" data-prov="nose">No estoy seguro</button></div>' +
        (estado === 'nose' ? '<p class="sm-dec-prov-t">Gracias. Si su área de compras necesita registrarnos, elija «No, necesitamos registrarlo» y les enviamos la solicitud con nuestros documentos.</p>' : '');
    }
    function enviar(v, extra) {
      var body = new URLSearchParams(); body.append('a', 'proveedor'); body.append('url', URL_PROP); body.append('respuesta', v);
      Object.keys(extra || {}).forEach(function (k) { body.append(k, extra[k]); });
      fetch(PANEL + '/api.php', { method: 'POST', body: body }).then(function (r) { return r.json(); })
        .then(function (d) { pintar(v === 'no' ? 'enviado' : v, d && d.enviado); })
        .catch(function () { pintar(v === 'no' ? 'enviado' : v, false); });
    }
    pintar(i.proveedor === 'no' && i.docs ? 'pedido' : i.proveedor);
    box.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-prov]'); if (!b) return;
      var v = b.getAttribute('data-prov');
      if (v === 'no') { pintar('no'); return; }
      [].forEach.call(box.querySelectorAll('button'), function (x) { x.disabled = true; });
      enviar(v);
    });
  }).catch(function () {});
  sec.addEventListener('click', function (ev) { if (ev.target.closest('.sm-dec-pdf') && !YO) toPanel('pdf'); });

  function toMake(d) {
    toPanel(key, d);
    var body = new URLSearchParams();
    Object.keys(d).forEach(function (k) { body.append(k, d[k] == null ? '' : d[k]); });
    // no-cors: el navegador entrega el formulario a Make sin esperar permisos de lectura de la respuesta.
    return fetch(MAKE, { method: 'POST', mode: 'no-cors', body: body });
  }

  function backup(d) {
    // Respaldo si Make no responde: ajustes/rechazo por FormSubmit; aceptación por correo del cliente.
    if (key === 'aceptar') {
      var e = encodeURIComponent;
      var txt = 'Hola, Nathalia:\n\nAprobamos la propuesta ' + NAME + '. Adjuntamos la orden de compra' + (d.oc_numero ? ' (N.° ' + d.oc_numero + ')' : '') + '.\n\n' +
        'Nombre: ' + d.nombre + '\nCargo: ' + d.cargo + '\nEmpresa: ' + d.empresa + '\nTeléfono: ' + d.telefono;
      window.location.href = 'mailto:' + TO.join(',') + '?subject=' + e(current.subject) + '&body=' + e(txt);
      return;
    }
    var f = document.createElement('form');
    f.method = 'POST'; f.action = BACKUP; f.style.display = 'none';
    var add = function (n, v) { var i = document.createElement('input'); i.type = 'hidden'; i.name = n; i.value = v || ''; f.appendChild(i); };
    add('_subject', current.subject); add('_cc', TO[1]); add('_template', 'table');
    add('_next', URL_PROP + '?enviado=' + key + '#decision');
    add('Propuesta', NAME); add('Tipo de ajuste', d.tipo_ajuste); add('Detalle', d.detalle);
    add('Nombre', d.nombre); add('Cargo', d.cargo); add('Empresa', d.empresa); add('Teléfono', d.telefono); add('email', d.email);
    document.body.appendChild(f); f.submit();
  }

  function done(msg) {
    close();
    var old = sec.querySelector('.sm-dec-done'); if (old) old.remove();
    var note = document.createElement('p');
    note.className = 'sm-dec-done'; note.textContent = msg;
    var lead = sec.querySelector('.sm-dec-lead');
    lead.parentNode.insertBefore(note, lead.nextSibling);
    sec.scrollIntoView({ behavior: 'smooth' });
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy || !valid()) return;
    var d = collect(), btn = form.querySelector('[type=submit]');
    busy = true; btn.disabled = true; btn.textContent = 'Enviando…';
    readFile().then(function (file) {
      if (file) { d.oc_nombre = file.nombre; d.oc_tipo = file.tipo; d.oc_base64 = file.base64; }
      return toMake(d).then(function () { done(current.done); }, function () { backup(d); });
    }, function (msg) { err(msg); })
      .then(function () { busy = false; btn.disabled = false; btn.textContent = 'Enviar'; });
  });

  var sent = (location.search.match(/[?&]enviado=(ajustes|rechazar)/) || [])[1];
  if (sent) {
    current = OPTS[sent];
    setTimeout(function () { done(current.done); }, 200);
    if (history.replaceState) history.replaceState(null, '', location.pathname + '#decision');
  }

  sec.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-opt]'); if (b) { open(b.getAttribute('data-opt')); return; }
    if (ev.target.closest('.sm-dec-close')) close();
  });
  dlg.addEventListener('click', function (ev) { if (ev.target === dlg) close(); });
})();
