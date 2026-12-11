document.addEventListener('DOMContentLoaded', () => {
    const currentPage = document.body.dataset.page;

    // =========================================================================
    // DATOS INICIALES COMPARTIDOS (PERSISTENCIA EN LOCALSTORAGE)
    // =========================================================================
    const DEFAULT_SERVICES = [
        {
            id: 'srv-1',
            title: 'Gasfitería y Reparación Express',
            company: 'Soluciones Hogar Lima',
            category: 'Hogar y Mantenimiento',
            urgency: 'Inmediata',
            price: 80,
            active: true,
            description: 'Detección de fugas, cambio de grifería y mantenimiento preventivo el mismo día.'
        },
        {
            id: 'srv-2',
            title: 'Contabilidad Mensual para PYMEs',
            company: 'Consultora Andina',
            category: 'Asesoría y Negocios',
            urgency: 'Programada',
            price: 220,
            active: true,
            description: 'Declaración de impuestos, libros electrónicos y ordenamiento financiero mensual.'
        },
        {
            id: 'srv-3',
            title: 'Diseño de Tienda Online y Catálogo',
            company: 'Pixel Sur Estudio',
            category: 'Tecnología y Diseño',
            urgency: 'Programada',
            price: 350,
            active: true,
            description: 'Creación de página web autoadministrable con pasarela de pagos para pequeños negocios.'
        },
        {
            id: 'srv-4',
            title: 'Limpieza Profunda de Oficinas y Locales',
            company: 'EcoLimpio Comercial',
            category: 'Hogar y Mantenimiento',
            urgency: 'Inmediata',
            price: 110,
            active: true,
            description: 'Desinfección integral de espacios comerciales con insumos ecológicos certificados.'
        },
        {
            id: 'srv-5',
            title: 'Fisioterapia y Ergonomía Laboral',
            company: 'Centro Vitalia',
            category: 'Bienestar y Salud',
            urgency: 'Programada',
            price: 95,
            active: true,
            description: 'Evaluación postural y sesiones de terapia física a domicilio o en consultorio.'
        }
    ];

    const DEFAULT_BOOKINGS = [
        {
            id: 'bk-101',
            clientName: 'Carlos Paredes',
            clientEmail: 'carlos.p@ejemplo.com',
            serviceId: 'srv-1',
            serviceTitle: 'Gasfitería y Reparación Express',
            company: 'Soluciones Hogar Lima',
            date: '2026-12-14',
            time: '09:00 AM',
            notes: 'Fuga menor en lavadero de cocina',
            status: 'Confirmado'
        },
        {
            id: 'bk-102',
            clientName: 'Lucía Torres',
            clientEmail: 'lucia.t@ejemplo.com',
            serviceId: 'srv-2',
            serviceTitle: 'Contabilidad Mensual para PYMEs',
            company: 'Consultora Andina',
            date: '2026-12-15',
            time: '03:00 PM',
            notes: 'Revisión de cierre anual',
            status: 'Pendiente'
        }
    ];

    function getServices() {
        const stored = localStorage.getItem('pulsoServices');
        if (!stored) {
            localStorage.setItem('pulsoServices', JSON.stringify(DEFAULT_SERVICES));
            return DEFAULT_SERVICES;
        }
        return JSON.parse(stored);
    }

    function saveServices(services) {
        localStorage.setItem('pulsoServices', JSON.stringify(services));
    }

    function getBookings() {
        const stored = localStorage.getItem('pulsoBookings');
        if (!stored) {
            localStorage.setItem('pulsoBookings', JSON.stringify(DEFAULT_BOOKINGS));
            return DEFAULT_BOOKINGS;
        }
        return JSON.parse(stored);
    }

    function saveBookings(bookings) {
        localStorage.setItem('pulsoBookings', JSON.stringify(bookings));
    }

    function getCurrentUser() {
        return JSON.parse(localStorage.getItem('pulsoComercialUser')) || {
            nombre: 'Invitado',
            edad: 30,
            correo: 'invitado@pulsocomercial.com',
            userType: currentPage
        };
    }

    // =========================================================================
    // UTILIDADES GLOBALES (CONSISTENCIA, AYUDA, ESTADO DEL SISTEMA)
    // =========================================================================
    const systemStatus = document.getElementById('system-status');
    function showSystemMessage(message, type = 'success') {
        if (!systemStatus) return;
        systemStatus.textContent = message;
        systemStatus.className = `status-banner ${type}`;
        systemStatus.classList.remove('hidden');
    }

    // Saludo personalizado en barra superior
    const userGreeting = document.getElementById('user-greeting');
    if (userGreeting) {
        const user = getCurrentUser();
        userGreeting.textContent = `Hola, ${user.nombre.split(' ')[0]}`;
    }

    // Botón global de tamaño de texto (A+ / A-)
    const btnContrast = document.getElementById('btn-contrast');
    if (btnContrast) {
        btnContrast.addEventListener('click', () => {
            document.documentElement.classList.toggle('large-text');
            const isLarge = document.documentElement.classList.contains('large-text');
            showSystemMessage(
                isLarge ? 'Tamaño de texto ampliado activado.' : 'Tamaño de texto estándar restablecido.',
                'success'
            );
        });
    }

    // Modal de ayuda compartido
    const btnHelp = document.getElementById('btn-help');
    const helpModal = document.getElementById('help-modal');
    if (btnHelp && helpModal) {
        btnHelp.addEventListener('click', () => helpModal.classList.remove('hidden'));
        helpModal.querySelectorAll('.btn-close-modal').forEach(btn => {
            btn.addEventListener('click', () => helpModal.classList.add('hidden'));
        });
        helpModal.addEventListener('click', (e) => {
            if (e.target === helpModal) helpModal.classList.add('hidden');
        });
    }

    // =========================================================================
    // SÍNTESIS DE VOZ (PARA MODO ACCESIBILIDAD)
    // =========================================================================
    function speakText(text) {
        if (!('speechSynthesis' in window)) {
            showSystemMessage('Tu navegador no soporta lectura por voz.', 'error');
            return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'es-ES';
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
        showSystemMessage('Leyendo en voz alta...', 'success');
    }

    // =========================================================================
    // LÓGICA 1: PÁGINA DE LOGIN (index.html)
    // =========================================================================
    if (currentPage === 'login') {
        const loginForm = document.getElementById('login-form');
        const nombreInput = document.getElementById('nombre');
        const edadInput = document.getElementById('edad');
        const correoInput = document.getElementById('correo');
        const btnSubmit = document.getElementById('btn-submit');
        const btnClear = document.getElementById('btn-clear');

        const ROUTE_MAP = {
            recurrente: { url: 'usuariorecurrente.html', label: 'Usuario Recurrente' },
            operador: { url: 'operador.html', label: 'Operador de Empresa' },
            accesibilidad: { url: 'accesibilidad.html', label: 'Modo Accesibilidad Mejorada' }
        };

        const savedUser = JSON.parse(localStorage.getItem('pulsoComercialUser'));
        if (savedUser) {
            nombreInput.value = savedUser.nombre || '';
            edadInput.value = savedUser.edad || '';
            correoInput.value = savedUser.correo || '';
            const radio = document.querySelector(`input[name="userType"][value="${savedUser.userType}"]`);
            if (radio) radio.checked = true;
            showSystemMessage(`Bienvenido de nuevo, ${savedUser.nombre}. Puedes ingresar o editar tus datos.`, 'success');
        }

        btnClear.addEventListener('click', () => {
            loginForm.reset();
            localStorage.removeItem('pulsoComercialUser');
            ['error-nombre', 'error-edad', 'error-correo'].forEach(id => document.getElementById(id).textContent = '');
            [nombreInput, edadInput, correoInput].forEach(el => el.classList.remove('input-error'));
            showSystemMessage('Datos limpiados correctamente.', 'success');
            nombreInput.focus();
        });

        function validateLogin() {
            let valid = true;
            const nombre = nombreInput.value.trim();
            const edad = parseInt(edadInput.value, 10);
            const correo = correoInput.value.trim();
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (nombre.length < 2) {
                nombreInput.classList.add('input-error');
                document.getElementById('error-nombre').textContent = 'Ingresa tu nombre completo.';
                valid = false;
            } else {
                nombreInput.classList.remove('input-error');
                document.getElementById('error-nombre').textContent = '';
            }

            if (isNaN(edad) || edad < 18 || edad > 120) {
                edadInput.classList.add('input-error');
                document.getElementById('error-edad').textContent = 'Debes tener entre 18 y 120 años.';
                valid = false;
            } else {
                edadInput.classList.remove('input-error');
                document.getElementById('error-edad').textContent = '';
            }

            if (!emailRegex.test(correo)) {
                correoInput.classList.add('input-error');
                document.getElementById('error-correo').textContent = 'Ingresa un correo electrónico válido.';
                valid = false;
            } else {
                correoInput.classList.remove('input-error');
                document.getElementById('error-correo').textContent = '';
            }

            return valid;
        }

        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validateLogin()) {
                showSystemMessage('Corrige los campos marcados en rojo para continuar.', 'error');
                return;
            }

            const selectedRole = document.querySelector('input[name="userType"]:checked').value;
            const routeInfo = ROUTE_MAP[selectedRole];

            const userData = {
                nombre: nombreInput.value.trim(),
                edad: parseInt(edadInput.value, 10),
                correo: correoInput.value.trim(),
                userType: selectedRole
            };

            localStorage.setItem('pulsoComercialUser', JSON.stringify(userData));
            btnSubmit.disabled = true;
            btnSubmit.textContent = 'Ingresando...';
            showSystemMessage(`Acceso concedido. Redirigiendo a ${routeInfo.label}...`, 'success');

            setTimeout(() => {
                window.location.href = routeInfo.url;
            }, 800);
        });
    }

    // =========================================================================
    // LÓGICA 2: USUARIO RECURRENTE Y MODO ACCESIBILIDAD
    // =========================================================================
    if (currentPage === 'recurrente' || currentPage === 'accesibilidad') {
        const isA11y = currentPage === 'accesibilidad';
        const servicesGrid = document.getElementById('services-grid');
        const resultsCounter = document.getElementById('results-counter');
        const searchInput = document.getElementById('filter-search');
        const categorySelect = document.getElementById('filter-category');
        const urgencySelect = document.getElementById('filter-urgency'); // Solo en recurrente.html
        const btnResetFilters = document.getElementById('btn-reset-filters');
        const userBookingsList = document.getElementById('user-bookings-list');
        const bookingCountSpan = document.getElementById('booking-count');

        // Modal de reserva
        const bookingModal = document.getElementById('booking-modal');
        const bookingForm = document.getElementById('booking-form');
        const bookingDateInput = document.getElementById('booking-date');

        // Establecer fecha mínima hoy
        const todayStr = new Date().toISOString().split('T')[0];
        if (bookingDateInput) bookingDateInput.min = todayStr;

        function renderCatalog() {
            const allServices = getServices().filter(s => s.active);
            const term = searchInput.value.toLowerCase().trim();
            const cat = categorySelect.value;
            const urg = urgencySelect ? urgencySelect.value : 'todas';

            const filtered = allServices.filter(srv => {
                const matchText = srv.title.toLowerCase().includes(term) ||
                                  srv.description.toLowerCase().includes(term) ||
                                  srv.company.toLowerCase().includes(term);
                const matchCat = cat === 'todas' || srv.category === cat;
                const matchUrg = urg === 'todas' || srv.urgency === urg;
                return matchText && matchCat && matchUrg;
            });

            resultsCounter.textContent = `Mostrando ${filtered.length} de ${allServices.length} servicios disponibles`;
            servicesGrid.innerHTML = '';

            if (filtered.length === 0) {
                servicesGrid.innerHTML = `
                    <div class="status-banner" style="grid-column: 1 / -1;">
                        No se encontraron servicios con esos filtros. Prueba restablecer la búsqueda.
                    </div>`;
                return;
            }

            filtered.forEach(srv => {
                const card = document.createElement('article');
                card.className = 'service-card';

                const speechSummary = `${srv.title}, ofrecido por ${srv.company}. Categoría ${srv.category}. Tarifa referencial ${srv.price} soles. ${srv.description}`;

                card.innerHTML = `
                    <div>
                        <div class="service-meta">
                            <span class="tag-category">${srv.category}</span>
                            <span class="tag-urgency">${srv.urgency}</span>
                        </div>
                        <h3>${srv.title}</h3>
                        <p class="service-company">🏢 ${srv.company}</p>
                        <p class="service-desc">${srv.description}</p>
                    </div>
                    <div>
                        <div class="service-footer">
                            <span class="service-price">S/ ${srv.price}</span>
                            ${!isA11y ? `<button type="button" class="btn-primary btn-select-service" data-id="${srv.id}">Elegir servicio</button>` : ''}
                        </div>
                        ${isA11y ? `
                        <div class="a11y-card-actions">
                            <button type="button" class="btn-speak btn-speak-card" data-text="${speechSummary}">🔊 Escuchar este servicio</button>
                            <button type="button" class="btn-primary btn-select-service" data-id="${srv.id}">Elegir este servicio</button>
                        </div>` : ''}
                    </div>
                `;
                servicesGrid.appendChild(card);
            });

            // Eventos para abrir modal de reserva
            document.querySelectorAll('.btn-select-service').forEach(btn => {
                btn.addEventListener('click', () => openBookingModal(btn.dataset.id));
            });

            // Eventos de lectura por tarjeta (Accesibilidad)
            if (isA11y) {
                document.querySelectorAll('.btn-speak-card').forEach(btn => {
                    btn.addEventListener('click', () => speakText(btn.dataset.text));
                });
            }
        }

        function openBookingModal(serviceId) {
            const srv = getServices().find(s => s.id === serviceId);
            if (!srv) return;
            document.getElementById('booking-service-id').value = srv.id;
            document.getElementById('modal-service-info').textContent = `${srv.title} (${srv.company}) — Tarifa: S/ ${srv.price}`;
            bookingDateInput.value = todayStr;
            bookingModal.classList.remove('hidden');
            if (isA11y) speakText(`Has seleccionado ${srv.title} de ${srv.company}. Completa la fecha y horario para confirmar.`);
        }

        document.querySelectorAll('.btn-close-booking').forEach(btn => {
            btn.addEventListener('click', () => bookingModal.classList.add('hidden'));
        });

        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = getCurrentUser();
            const serviceId = document.getElementById('booking-service-id').value;
            const srv = getServices().find(s => s.id === serviceId);
            if (!srv) return;

            const newBooking = {
                id: 'bk-' + Date.now(),
                clientName: user.nombre,
                clientEmail: user.correo,
                serviceId: srv.id,
                serviceTitle: srv.title,
                company: srv.company,
                date: bookingDateInput.value,
                time: document.getElementById('booking-time').value,
                notes: document.getElementById('booking-notes').value.trim() || 'Sin notas adicionales',
                status: 'Pendiente'
            };

            const bookings = getBookings();
            bookings.unshift(newBooking);
            saveBookings(bookings);

            bookingModal.classList.add('hidden');
            bookingForm.reset();
            renderUserBookings();
            const msg = `Servicio "${srv.title}" agendado para el ${newBooking.date} a las ${newBooking.time}.`;
            showSystemMessage(msg, 'success');
            if (isA11y) speakText(msg);
        });

        function renderUserBookings() {
            const user = getCurrentUser();
            const bookings = getBookings().filter(b => b.clientEmail === user.correo || b.clientName === user.nombre);
            if (bookingCountSpan) bookingCountSpan.textContent = bookings.length;

            if (bookings.length === 0) {
                userBookingsList.innerHTML = `<p class="subtitle">Aún no has solicitado ningún servicio. Explora el catálogo arriba.</p>`;
                return;
            }

            userBookingsList.innerHTML = bookings.map(b => `
                <div class="booking-item">
                    <div>
                        <strong>${b.serviceTitle}</strong> — <span>${b.company}</span><br>
                        <small>📅 ${b.date} | ⏰ ${b.time} | Estado: <strong>${b.status}</strong></small>
                    </div>
                    <button type="button" class="btn-secondary btn-sm btn-cancel-booking" data-id="${b.id}">
                        Cancelar cita
                    </button>
                </div>
            `).join('');

            document.querySelectorAll('.btn-cancel-booking').forEach(btn => {
                btn.addEventListener('click', () => {
                    const updated = getBookings().filter(b => b.id !== btn.dataset.id);
                    saveBookings(updated);
                    renderUserBookings();
                    showSystemMessage('La cita fue cancelada correctamente.', 'success');
                });
            });
        }

        // Eventos de filtrado
        searchInput.addEventListener('input', renderCatalog);
        categorySelect.addEventListener('change', renderCatalog);
        if (urgencySelect) urgencySelect.addEventListener('change', renderCatalog);

        btnResetFilters.addEventListener('click', () => {
            searchInput.value = '';
            categorySelect.value = 'todas';
            if (urgencySelect) urgencySelect.value = 'todas';
            renderCatalog();
            showSystemMessage('Filtros restablecidos.', 'success');
        });

        // Controles exclusivos de accesibilidad.html
        if (isA11y) {
            let currentFontSize = 19;
            document.getElementById('btn-font-increase').addEventListener('click', () => {
                currentFontSize = Math.min(25, currentFontSize + 2);
                document.documentElement.style.fontSize = `${currentFontSize}px`;
                showSystemMessage(`Tamaño de letra aumentado (${currentFontSize}px).`, 'success');
            });

            document.getElementById('btn-font-decrease').addEventListener('click', () => {
                currentFontSize = Math.max(16, currentFontSize - 2);
                document.documentElement.style.fontSize = `${currentFontSize}px`;
                showSystemMessage(`Tamaño de letra reducido (${currentFontSize}px).`, 'success');
            });

            document.getElementById('btn-font-reset').addEventListener('click', () => {
                currentFontSize = 19;
                document.documentElement.style.fontSize = '19px';
                showSystemMessage('Tamaño de letra restablecido.', 'success');
            });

            document.getElementById('btn-stop-speech').addEventListener('click', () => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                showSystemMessage('Lectura de voz detenida.', 'success');
            });

            document.getElementById('btn-read-intro').addEventListener('click', () => {
                speakText('Bienvenido al modo de accesibilidad mejorada de Pulso Comercial. Aquí puedes buscar servicios por palabra clave o categoría, escuchar la descripción de cada empresa y agendar tu cita.');
            });

            document.getElementById('btn-read-results').addEventListener('click', () => {
                speakText(resultsCounter.textContent);
            });

            document.querySelectorAll('.btn-speak[data-speak-target]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const target = document.getElementById(btn.dataset.speakTarget);
                    if (target) speakText(target.innerText);
                });
            });
        }

        renderCatalog();
        renderUserBookings();
    }

    // =========================================================================
    // LÓGICA 3: PANEL DE OPERADOR PYME (operador.html)
    // =========================================================================
    if (currentPage === 'operador') {
        const opServicesList = document.getElementById('operator-services-list');
        const bookingsTableBody = document.getElementById('bookings-table-body');
        const filterStatusSelect = document.getElementById('filter-booking-status');
        const btnToggleNew = document.getElementById('btn-toggle-new-service');
        const btnCancelService = document.getElementById('btn-cancel-service');
        const newServiceForm = document.getElementById('new-service-form');

        btnToggleNew.addEventListener('click', () => {
            newServiceForm.classList.toggle('hidden');
        });

        btnCancelService.addEventListener('click', () => {
            newServiceForm.classList.add('hidden');
            newServiceForm.reset();
        });

        newServiceForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const services = getServices();
            const newSrv = {
                id: 'srv-' + Date.now(),
                title: document.getElementById('srv-title').value.trim(),
                company: document.getElementById('srv-company').value.trim(),
                category: document.getElementById('srv-category').value,
                urgency: document.getElementById('srv-urgency').value,
                price: parseFloat(document.getElementById('srv-price').value),
                description: document.getElementById('srv-desc').value.trim(),
                active: true
            };

            services.unshift(newSrv);
            saveServices(services);
            newServiceForm.reset();
            newServiceForm.classList.add('hidden');
            renderOperatorDashboard();
            showSystemMessage(`Servicio "${newSrv.title}" publicado en la plataforma.`, 'success');
        });

        function renderOperatorDashboard() {
            const services = getServices();
            const bookings = getBookings();

            // Actualizar KPIs
            document.getElementById('kpi-total-services').textContent = services.length;
            document.getElementById('kpi-active-services').textContent = services.filter(s => s.active).length;
            document.getElementById('kpi-total-bookings').textContent = bookings.length;

            // Renderizar tarjetas de control de servicios
            opServicesList.innerHTML = services.map(srv => `
                <div class="op-service-card ${srv.active ? '' : 'paused'}">
                    <div>
                        <div class="service-meta">
                            <span class="tag-category">${srv.category}</span>
                            <span class="status-pill ${srv.active ? 'active' : 'paused'}">
                                ${srv.active ? 'Activo' : 'Pausado'}
                            </span>
                        </div>
                        <h3>${srv.title}</h3>
                        <p class="service-company">${srv.company} — S/ ${srv.price}</p>
                        <p class="service-desc">${srv.description}</p>
                    </div>
                    <div class="service-footer">
                        <button type="button" class="btn-secondary btn-sm btn-toggle-status" data-id="${srv.id}">
                            ${srv.active ? 'Pausar servicio' : 'Activar servicio'}
                        </button>
                    </div>
                </div>
            `).join('');

            document.querySelectorAll('.btn-toggle-status').forEach(btn => {
                btn.addEventListener('click', () => {
                    const updated = getServices().map(s => {
                        if (s.id === btn.dataset.id) s.active = !s.active;
                        return s;
                    });
                    saveServices(updated);
                    renderOperatorDashboard();
                    showSystemMessage('Estado de disponibilidad del servicio actualizado.', 'success');
                });
            });

            renderBookingsTable();
        }

        function renderBookingsTable() {
            const filterVal = filterStatusSelect.value;
            const bookings = getBookings().filter(b => filterVal === 'todos' || b.status === filterVal);

            if (bookings.length === 0) {
                bookingsTableBody.innerHTML = `
                    <tr>
                        <td colspan="7" style="text-align:center; padding: 1.5rem;">
                            No hay citas agendadas bajo este filtro.
                        </td>
                    </tr>`;
                return;
            }

            bookingsTableBody.innerHTML = bookings.map(b => `
                <tr>
                    <td>
                        <strong>${b.clientName}</strong><br>
                        <small>${b.clientEmail}</small>
                    </td>
                    <td>${b.serviceTitle}</td>
                    <td>${b.company}</td>
                    <td>${b.date}<br><small>${b.time}</small></td>
                    <td>${b.notes}</td>
                    <td><span class="status-pill ${b.status}">${b.status}</span></td>
                    <td>
                        <select class="status-selector btn-sm" data-id="${b.id}" aria-label="Cambiar estado de cita">
                            <option value="Pendiente" ${b.status === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                            <option value="Confirmado" ${b.status === 'Confirmado' ? 'selected' : ''}>Confirmado</option>
                            <option value="Completado" ${b.status === 'Completado' ? 'selected' : ''}>Completado</option>
                        </select>
                    </td>
                </tr>
            `).join('');

            document.querySelectorAll('.status-selector').forEach(sel => {
                sel.addEventListener('change', () => {
                    const updated = getBookings().map(b => {
                        if (b.id === sel.dataset.id) b.status = sel.value;
                        return b;
                    });
                    saveBookings(updated);
                    renderOperatorDashboard();
                    showSystemMessage(`Estado de cita actualizado a "${sel.value}".`, 'success');
                });
            });
        }

        filterStatusSelect.addEventListener('change', renderBookingsTable);
        renderOperatorDashboard();
    }
});