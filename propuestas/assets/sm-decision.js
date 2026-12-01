/* "¿Cómo seguimos?" — aceptar, pedir ajustes o rechazar la propuesta.
   Las tres opciones se envían de inmediato a Make (escenario "Simoné · A4 Respuestas de propuestas"),
   que registra la respuesta, avisa a experienciasimone@gmail.com y proyectos@experienciasimone.com
   y le envía una copia al cliente. Si Make no responde, se usa el envío de respaldo (FormSubmit / correo). */
(function () {
  var TO = ['experienciasimone@gmail.com', 'proyectos@experienciasimone.com'];
  var MAKE = 'https://hook.us2.make.com/6iddtgjt3ujv20ibn3buf8g12x80vwr8';
  var BACKUP = 'https://formsubmit.co/' + TO[0];
  var MAX_MB = 4;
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
      title: 'Rechazar la propuesta',
      sub: 'Sus comentarios nos ayudan a mejorar y a hacer seguimiento. Nos llegan de inmediato y usted recibe una copia en su correo.',
      fields: '<label>Motivo y comentarios<textarea name="detalle" required></textarea></label>',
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
        '<div class="sm-dec-opt"><span class="sm-dec-n">3</span><h3>Rechazar la propuesta</h3><p>Déjenos sus comentarios sobre el motivo. Nos ayudan a mejorar y a hacer seguimiento.</p>' +
          '<button type="button" class="sm-dec-btn" data-opt="rechazar">Rechazar y dejar comentarios</button></div>' +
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
    ['nombre', 'cargo', 'empresa', 'telefono', 'email', 'detalle', 'oc_numero'].forEach(function (n) {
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

  function toMake(d) {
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
