/* global $, bootstrap */

const initDateTime = () => {
  const target = document.querySelector('[data-current-datetime]');
  if (!target) return;

  const update = () => {
    const now = new Date();
    const formatted = now.toLocaleString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    target.textContent = formatted;
  };

  update();
  setInterval(update, 1000);
};

const initTextSizeControls = () => {
  const increase = document.querySelector('[data-text-size="increase"]');
  const decrease = document.querySelector('[data-text-size="decrease"]');
  if (!increase || !decrease) return;

  const applySize = (size) => {
    document.body.classList.remove('text-size-sm', 'text-size-lg');
    if (size === 'sm') document.body.classList.add('text-size-sm');
    if (size === 'lg') document.body.classList.add('text-size-lg');
  };

  increase.addEventListener('click', () => applySize('lg'));
  decrease.addEventListener('click', () => applySize('sm'));
};

const initReadMore = () => {
  if (typeof $ === 'undefined') return;

  $('.read-more-toggle').on('click', function () {
    const targetId = $(this).data('target');
    const target = $(targetId);
    if (!target.length) return;

    target.slideToggle(200);
    const isExpanded = $(this).attr('aria-expanded') === 'true';
    $(this).attr('aria-expanded', String(!isExpanded));
    $(this).text(isExpanded ? 'Leer más' : 'Leer menos');
  });
};

const initCourses = () => {
  const container = document.querySelector('[data-course-grid]');
  if (!container) return;

  const searchInput = document.querySelector('[data-course-search]');
  const categorySelect = document.querySelector('[data-course-category]');
  const clearBtn = document.querySelector('[data-course-clear]');
  const emptyState = document.querySelector('[data-course-empty]');

  let courses = [];

  const render = (items) => {
    container.innerHTML = '';
    if (!items.length) {
      emptyState?.classList.remove('d-none');
      return;
    }
    emptyState?.classList.add('d-none');

    items.forEach((course) => {
      const col = document.createElement('div');
      col.className = 'col-12 col-md-6 col-lg-4';
      col.innerHTML = `
        <div class="card h-100">
          <img src="${course.image}" class="card-img-top" alt="${course.alt}">
          <div class="card-body d-flex flex-column">
            <h3 class="h5">${course.title}</h3>
            <p class="mb-1"><strong>Categoría:</strong> ${course.category}</p>
            <p class="mb-3"><strong>Nivel:</strong> ${course.level}</p>
            <a class="btn btn-outline-primary mt-auto" href="${course.url}">Ver detalles</a>
          </div>
        </div>
      `;
      container.appendChild(col);
    });
  };

  const applyFilters = () => {
    const query = (searchInput?.value || '').toLowerCase();
    const category = categorySelect?.value || 'all';

    const filtered = courses.filter((course) => {
      const matchesTitle = course.title.toLowerCase().includes(query);
      const matchesCategory = category === 'all' || course.category === category;
      return matchesTitle && matchesCategory;
    });

    render(filtered);
  };

  fetch(new URL('data/cursos.json', window.location.href))
    .then((response) => response.json())
    .then((data) => {
      courses = data;
      render(courses);
    })
    .catch(() => {
      const isFile = window.location.protocol === 'file:';
      const message = isFile
        ? 'No se pudieron cargar los cursos. Abre el sitio con un servidor local (por ejemplo, Live Server) para permitir la carga del JSON.'
        : 'No se pudieron cargar los cursos.';
      container.innerHTML = `<p class="text-danger">${message}</p>`;
    });

  searchInput?.addEventListener('keyup', applyFilters);
  categorySelect?.addEventListener('change', applyFilters);
  clearBtn?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    if (categorySelect) categorySelect.value = 'all';
    render(courses);
  });
};

const initTeachersTable = () => {
  const table = document.querySelector('[data-sortable-table]');
  if (!table) return;

  const tbody = table.querySelector('tbody');
  const headers = table.querySelectorAll('thead th[data-key]');

  headers.forEach((header) => {
    header.addEventListener('click', () => {
      const key = header.dataset.key;
      const order = header.dataset.order === 'asc' ? 'desc' : 'asc';

      headers.forEach((h) => {
        h.dataset.order = '';
        h.classList.remove('sort-active');
      });

      header.dataset.order = order;
      header.classList.add('sort-active');

      const rows = Array.from(tbody.querySelectorAll('tr'));
      rows.sort((a, b) => {
        const aValue = a.querySelector(`[data-key="${key}"]`)?.textContent.trim() || '';
        const bValue = b.querySelector(`[data-key="${key}"]`)?.textContent.trim() || '';

        const aNum = Number(aValue.replace(',', '.'));
        const bNum = Number(bValue.replace(',', '.'));

        const isNumeric = !Number.isNaN(aNum) && !Number.isNaN(bNum);
        const comparison = isNumeric
          ? aNum - bNum
          : aValue.localeCompare(bValue, 'es', { sensitivity: 'base' });

        return order === 'asc' ? comparison : -comparison;
      });

      rows.forEach((row) => tbody.appendChild(row));
    });
  });
};

const initFormValidation = () => {
  if (typeof $ === 'undefined') return;
  const form = $('#contact-form');
  if (!form.length) return;

  const fields = {
    name: {
      input: $('#nombre'),
      validator: (value) => value.trim().length >= 3,
      message: 'El nombre debe tener al menos 3 caracteres.',
    },
    email: {
      input: $('#correo'),
      validator: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
      message: 'Introduce un correo electrónico válido.',
    },
    topic: {
      input: $('#tematica'),
      validator: (value) => value.trim() !== '',
      message: 'Selecciona una temática.',
    },
    message: {
      input: $('#mensaje'),
      validator: (value) => value.trim().length >= 30,
      message: 'El mensaje debe tener al menos 30 caracteres.',
    },
  };

  const updateCounter = () => {
    const counter = $('#mensaje-counter');
    const length = fields.message.input.val().length;
    counter.text(`${length} caracteres`);
  };

  const showError = (field, isValid) => {
    const feedback = field.input.next('.invalid-feedback');
    if (isValid) {
      field.input.removeClass('is-invalid').addClass('is-valid');
      feedback.text('');
    } else {
      field.input.removeClass('is-valid').addClass('is-invalid');
      feedback.text(field.message);
    }
  };

  Object.values(fields).forEach((field) => {
    field.input.on('blur', () => {
      const isValid = field.validator(field.input.val());
      showError(field, isValid);
    });
  });

  fields.message.input.on('input', updateCounter);
  updateCounter();

  form.on('submit', (event) => {
    let allValid = true;

    Object.values(fields).forEach((field) => {
      const isValid = field.validator(field.input.val());
      showError(field, isValid);
      if (!isValid) allValid = false;
    });

    if (!allValid) {
      event.preventDefault();
      $('#form-success').addClass('d-none');
      return;
    }

    event.preventDefault();
    $('#form-success').removeClass('d-none');
    form[0].reset();
    form.find('.is-valid').removeClass('is-valid');
    updateCounter();
  });
};

const initPrintButtons = () => {
  document.querySelectorAll('[data-print-page]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });
};

const initBootstrapTooltips = () => {
  if (typeof bootstrap === 'undefined') return;
  document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach((el) => {
    new bootstrap.Tooltip(el);
  });
};

document.addEventListener('DOMContentLoaded', () => {
  initDateTime();
  initTextSizeControls();
  initReadMore();
  initCourses();
  initTeachersTable();
  initFormValidation();
  initPrintButtons();
  initBootstrapTooltips();
});
