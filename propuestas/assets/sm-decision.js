/* "¿Cómo seguimos?" — aceptar, pedir ajustes o rechazar la propuesta.
   Abre el mensaje en Gmail, Outlook o la app de correo, dirigido a los dos correos de Simoné. */
(function () {
  var TO = ['experienciasimone@gmail.com', 'proyectos@experienciasimone.com'];
  var ENDPOINT = 'https://formsubmit.co/' + TO[0];
  var sec = document.getElementById('decision');
  if (!sec) return;
  var NAME = sec.getAttribute('data-name') || 'la propuesta';
  var PDF = sec.getAttribute('data-pdf');

  var OPTS = {
    aceptar: {
      title: 'Aceptar la propuesta',
      sub: 'Complete sus datos y elija cómo enviar el correo. Recuerde adjuntar la orden de compra antes de enviarlo.',
      fields: '<label>Número de orden de compra (si ya lo tiene)<input name="oc"></label>',
      subject: 'Aprobación · ' + NAME,
      body: function (d) {
        return 'Hola, Nathalia:\n\nAprobamos la propuesta ' + NAME + '. Adjuntamos la orden de compra' + (d.oc ? ' (N.° ' + d.oc + ')' : '') + '.\n\n' + firma(d);
      }
    },
    ajustes: {
      direct: true,
      title: 'Pedir ajustes',
      sub: 'Cuéntenos qué necesita ajustar y le enviamos una nueva versión. Su mensaje nos llega directamente y usted recibe una copia en su correo.',
      fields: '<fieldset class="sm-dec-checks"><legend>Tipo de ajuste</legend>' +
        '<label><input type="checkbox" data-tipo value="Logístico"> Logístico</label>' +
        '<label><input type="checkbox" data-tipo value="Presupuestal"> Presupuestal</label>' +
        '<label><input type="checkbox" data-tipo value="Metodológico"> Metodológico</label></fieldset>' +
        '<input type="hidden" name="Tipo de ajuste">' +
        '<label>¿Qué necesita cambiar?<textarea name="Qué necesita cambiar" required></textarea></label>',
      subject: 'Ajustes a la propuesta · ' + NAME,
      body: function (d) {
        return 'Hola, Nathalia:\n\nQueremos ajustar la propuesta ' + NAME + '.\n\nTipo de ajuste: ' + (d.tipo || 'Sin especificar') + '\n\nQué necesitamos cambiar:\n' + d.detalle + '\n\n' + firma(d);
      }
    },
    rechazar: {
      direct: true,
      title: 'Rechazar la propuesta',
      sub: 'Sus comentarios nos ayudan a mejorar y a hacer seguimiento. Nos llegan directamente y usted recibe una copia en su correo.',
      fields: '<label>Motivo y comentarios<textarea name="Motivo y comentarios" required></textarea></label>',
      subject: 'Propuesta no aprobada · ' + NAME,
      body: function (d) {
        return 'Hola, Nathalia:\n\nEn esta ocasión no vamos a avanzar con la propuesta ' + NAME + '.\n\nMotivo y comentarios:\n' + d.motivo + '\n\n' + firma(d);
      }
    }
  };

  function firma(d) {
    return 'Nombre: ' + (d.nombre || '') + '\nCargo: ' + (d.cargo || '') + '\nEmpresa: ' + (d.empresa || '') + '\nTeléfono: ' + (d.tel || '');
  }

  sec.innerHTML =
    '<div class="sm-dec-wrap">' +
      '<p class="sm-dec-eb">Siguiente paso</p>' +
      '<h2>¿Cómo seguimos?</h2>' +
      '<p class="sm-dec-lead">Elija una opción. Los ajustes y el rechazo se envían desde aquí mismo y usted recibe una copia en su correo. Para aceptar, envíenos la orden de compra desde Gmail, Outlook o su aplicación de correo.</p>' +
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
    '<dialog class="sm-dec-modal" aria-labelledby="sm-dec-title"><form class="sm-dec-form" method="dialog" novalidate></form></dialog>' +
    '<div class="sm-dec-toast" role="status"></div>';

  var dlg = sec.querySelector('dialog');
  var form = sec.querySelector('.sm-dec-form');
  var toast = sec.querySelector('.sm-dec-toast');
  var current = null;

  function openDirect(key) {
    current = OPTS[key];
    var back = location.href.split('#')[0].split('?')[0] + '?enviado=' + key + '#decision';
    var auto = key === 'rechazar'
      ? 'Gracias por revisar la propuesta ' + NAME + ' y por contarnos el motivo. Esta es una copia de su mensaje. Nathalia Velasco · Simoné · 321 773 8039'
      : 'Recibimos su solicitud de ajustes a la propuesta ' + NAME + '. Le enviaremos una nueva versión. Esta es una copia de su mensaje. Nathalia Velasco · Simoné · 321 773 8039';
    var h = function (n, v) { return '<input type="hidden" name="' + n + '" value="' + String(v).replace(/"/g, '&quot;') + '">'; };
    form.setAttribute('method', 'POST');
    form.setAttribute('action', ENDPOINT);
    form.innerHTML =
      '<button type="button" class="sm-dec-close" aria-label="Cerrar">×</button>' +
      '<h3 id="sm-dec-title">' + current.title + '</h3>' +
      '<p class="sm-dec-sub">' + current.sub + '</p>' +
      h('_subject', current.subject) + h('_cc', TO[1]) + h('_template', 'table') + h('_next', back) + h('_autoresponse', auto) + h('Propuesta', NAME) +
      current.fields +
      '<div class="sm-dec-row"><label>Nombre<input name="Nombre" autocomplete="name" required></label><label>Cargo<input name="Cargo" autocomplete="organization-title"></label></div>' +
      '<div class="sm-dec-row"><label>Empresa<input name="Empresa" autocomplete="organization"></label><label>Teléfono<input name="Teléfono" type="tel" autocomplete="tel"></label></div>' +
      '<label>Su correo (le llega una copia del mensaje)<input name="email" type="email" autocomplete="email" required></label>' +
      '<p class="sm-dec-err">Complete los campos obligatorios.</p>' +
      '<div class="sm-dec-send"><div class="btns"><button type="submit" class="main">Enviar</button></div>' +
      '<p class="sm-dec-note">Al enviar, verá una verificación rápida de seguridad y volverá a esta página.</p></div>';
    form.style.position = 'relative';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var first = form.querySelector('textarea'); if (first) first.focus();
  }

  function open(key) {
    if (OPTS[key].direct) return openDirect(key);
    form.setAttribute('method', 'dialog');
    form.removeAttribute('action');
    current = OPTS[key];
    form.innerHTML =
      '<button type="button" class="sm-dec-close" aria-label="Cerrar">×</button>' +
      '<h3 id="sm-dec-title">' + current.title + '</h3>' +
      '<p class="sm-dec-sub">' + current.sub + '</p>' +
      current.fields +
      '<div class="sm-dec-row"><label>Nombre<input name="nombre" autocomplete="name" required></label><label>Cargo<input name="cargo" autocomplete="organization-title"></label></div>' +
      '<div class="sm-dec-row"><label>Empresa<input name="empresa" autocomplete="organization"></label><label>Teléfono<input name="tel" type="tel" autocomplete="tel"></label></div>' +
      '<p class="sm-dec-err">Complete los campos obligatorios.</p>' +
      '<div class="sm-dec-send"><p>Enviar con:</p><div class="btns">' +
        '<button type="button" class="main" data-via="gmail">Gmail</button>' +
        '<button type="button" class="main" data-via="outlook">Outlook</button>' +
        '<button type="button" data-via="app">Otra aplicación de correo</button>' +
        '<button type="button" data-via="copy">Copiar mensaje</button>' +
      '</div><p class="sm-dec-note">Se abre una ventana nueva con el correo listo para experienciasimone@gmail.com y proyectos@experienciasimone.com. Solo falta darle Enviar.</p></div>';
    form.style.position = 'relative';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    var first = form.querySelector('textarea, input'); if (first) first.focus();
  }

  function data() {
    var fd = new FormData(form), d = {};
    fd.forEach(function (v, k) { d[k] = d[k] ? d[k] + ', ' + v : String(v).trim(); });
    return d;
  }

  function valid() {
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      var bad = !el.value.trim(); el.style.borderColor = bad ? '#C0392B' : ''; if (bad) ok = false;
    });
    form.querySelector('.sm-dec-err').style.display = ok ? 'none' : 'block';
    return ok;
  }

  function show(msg) {
    toast.textContent = msg; toast.style.display = 'block';
    clearTimeout(show.t); show.t = setTimeout(function () { toast.style.display = 'none'; }, 3500);
  }

  function send(via) {
    if (!valid()) return;
    var d = data(), su = current.subject, body = current.body(d), e = encodeURIComponent;
    if (via === 'gmail') {
      window.open('https://mail.google.com/mail/?view=cm&fs=1&to=' + e(TO.join(',')) + '&su=' + e(su) + '&body=' + e(body), '_blank', 'noopener');
    } else if (via === 'outlook') {
      window.open('https://outlook.office.com/mail/deeplink/compose?to=' + e(TO.join(',')) + '&subject=' + e(su) + '&body=' + e(body), '_blank', 'noopener');
    } else if (via === 'app') {
      window.location.href = 'mailto:' + TO.join(',') + '?subject=' + e(su) + '&body=' + e(body);
    } else {
      var txt = 'Para: ' + TO.join(', ') + '\nAsunto: ' + su + '\n\n' + body;
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
        function () { show('Mensaje copiado. Péguelo en un correo para ' + TO.join(' y ')); },
        function () { window.prompt('Copie este mensaje:', txt); });
      return;
    }
    show('Se abrió el correo en una ventana nueva. Solo falta darle Enviar.');
  }

  form.addEventListener('submit', function (ev) {
    if (form.getAttribute('method') !== 'POST') return;
    var tipos = [].map.call(form.querySelectorAll('[data-tipo]:checked'), function (c) { return c.value; });
    var t = form.querySelector('[name="Tipo de ajuste"]'); if (t) t.value = tipos.join(', ') || 'Sin especificar';
    var mail = form.querySelector('[name=email]');
    var okMail = mail && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail.value.trim());
    if (!valid() || !okMail) { ev.preventDefault(); if (mail && !okMail) { mail.style.borderColor = '#C0392B'; form.querySelector('.sm-dec-err').style.display = 'block'; } }
  });

  var sent = (location.search.match(/[?&]enviado=(ajustes|rechazar)/) || [])[1];
  if (sent) {
    var lead = sec.querySelector('.sm-dec-lead');
    var note = document.createElement('p');
    note.className = 'sm-dec-done';
    note.textContent = sent === 'rechazar'
      ? 'Gracias. Recibimos sus comentarios y le enviamos una copia a su correo.'
      : 'Gracias. Recibimos su solicitud de ajustes y le enviamos una copia a su correo. Pronto le compartimos la nueva versión.';
    lead.parentNode.insertBefore(note, lead.nextSibling);
    setTimeout(function () { sec.scrollIntoView({ behavior: 'smooth' }); }, 200);
    if (history.replaceState) history.replaceState(null, '', location.pathname + '#decision');
  }

  sec.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-opt]'); if (b) { open(b.getAttribute('data-opt')); return; }
    var v = ev.target.closest('[data-via]'); if (v) { send(v.getAttribute('data-via')); return; }
    if (ev.target.closest('.sm-dec-close')) dlg.close ? dlg.close() : dlg.removeAttribute('open');
  });
  dlg.addEventListener('click', function (ev) { if (ev.target === dlg && dlg.close) dlg.close(); });
})();
