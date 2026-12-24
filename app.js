'use strict';

const els = {
  form: document.querySelector('.filters'),
  q: document.getElementById('q'),
  domain: document.getElementById('domain'),
  count: document.getElementById('count'),
  state: document.getElementById('state'),
  list: document.getElementById('list'),
  template: document.getElementById('card-template'),
  dialog: document.getElementById('details'),
  detailsTitle: document.getElementById('details-title'),
  detailsBody: document.getElementById('details-body')
};

let all = [];
let lastFocusedButton = null;

async function loadInternships() {
  showState('loading');

  try {
    const response = await fetch('data/internships.json');

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const body = await response.json();

    if (!Array.isArray(body.internships)) {
      throw new Error('Invalid internship data');
    }

    all = body.internships;
    fillDomainOptions(all);
    update();

  } catch (error) {
    console.error('Could not load internships:', error);
    showState('error');
  }
}

function fillDomainOptions(list) {
  for (const domain of Board.uniqueValues(list, 'domain')) {
    els.domain.add(new Option(domain, domain));
  }
}

function currentFilters() {
  return {
    query: els.q.value,
    domain: els.domain.value,
    mode: els.form.elements.mode.value
  };
}

function update() {
  const shown = Board.filterInternships(all, currentFilters());

  els.count.textContent = Board.countLabel(shown.length);

  if (shown.length === 0) {
    showState('empty');
  } else {
    showState(null);
    render(shown);
  }
}

function showState(state) {
  els.state.hidden = state === null;
  els.state.replaceChildren();

  els.list.setAttribute('aria-busy', state === 'loading' ? 'true' : 'false');

  if (state === null) return;

  const message = document.createElement('p');

  if (state === 'loading') {
    message.textContent = 'Loading internships...';
    els.state.append(message);
  }

  if (state === 'empty') {
    message.textContent = 'No internships match.';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Clear filters';

    button.addEventListener('click', () => {
      els.form.reset();
      update();
      els.q.focus();
    });

    els.state.append(message, button);
  }

  if (state === 'error') {
    message.textContent = 'We could not load internships.';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Retry';

    button.addEventListener('click', loadInternships);

    els.state.append(message, button);
  }
}

function render(list) {
  els.list.replaceChildren();

  for (const item of list) {
    const clone = els.template.content.cloneNode(true);

    clone.querySelector('.card-title').textContent = item.title;
    clone.querySelector('.card-domain').textContent = item.domain;
    clone.querySelector('.card-mode').textContent = item.mode;
    clone.querySelector('.card-location').textContent = item.location;
    clone.querySelector('.card-openings').textContent =
      `${item.openings} openings`;

    clone.querySelector('.card-apply-by').textContent =
      item.applyBy || 'Apply-by date not specified';

    const skillsList = clone.querySelector('.card-skills');

    for (const skill of item.skills || []) {
      const li = document.createElement('li');
      li.textContent = skill;
      skillsList.append(li);
    }

    const button = clone.querySelector('.details-btn');

    button.setAttribute(
      'aria-label',
      `View details for ${item.title}`
    );

    button.addEventListener('click', () => {
      openDetails(item, button);
    });

    els.list.append(clone);
  }
}

function openDetails(item, button) {
  lastFocusedButton = button;

  els.detailsTitle.textContent = item.title;
  els.detailsBody.replaceChildren();

  const details = [
    ['Domain', item.domain],
    ['Work Mode', item.mode],
    ['Location', item.location],
    ['Skills', (item.skills || []).join(', ')],
    ['Openings', item.openings],
    ['Apply By', item.applyBy || 'Not specified'],
    ['Description', item.description || 'No additional description available.']
  ];

  for (const [label, value] of details) {
    const paragraph = document.createElement('p');
    const strong = document.createElement('strong');

    strong.textContent = `${label}: `;

    paragraph.append(strong, document.createTextNode(String(value)));
    els.detailsBody.append(paragraph);
  }

  els.dialog.showModal();
}

els.dialog.addEventListener('close', () => {
  if (lastFocusedButton) {
    lastFocusedButton.focus();
  }
});

els.form.addEventListener('input', update);
els.form.addEventListener('change', update);

loadInternships();