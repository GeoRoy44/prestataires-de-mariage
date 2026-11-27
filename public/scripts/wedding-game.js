const budget = 12;
const stages = [
  {
    label: 'Le lieu', title: 'Où les invités se retrouvent-ils ?',
    description: 'Le lieu donne le ton. Il fixe aussi la part du budget disponible pour la suite.',
    options: [
      ['Une salle de proximité', 2, 'Un espace simple que vous pouvez aménager.'],
      ['Un domaine avec jardin', 5, 'De la place pour le cocktail et les photos dehors.'],
    ],
  },
  {
    label: 'Le repas', title: 'Que partage-t-on à table ?',
    description: 'Le format du repas change le rythme de la soirée.',
    options: [
      ['Un buffet à partager', 2, 'Des invités qui circulent et se croisent.'],
      ['Un dîner servi à table', 4, 'Plusieurs temps à table, avec un service à coordonner.'],
    ],
  },
  {
    label: 'Les souvenirs', title: 'Quel souvenir aimeriez-vous garder ?',
    description: 'Quelques heures suffisent parfois. D’autres moments méritent, à vos yeux, d’être filmés.',
    options: [
      ['Des photos des temps forts', 2, 'La cérémonie et les retrouvailles en images.'],
      ['Un reportage photo et vidéo', 4, 'Des images et des voix, des préparatifs à la fête.'],
    ],
  },
  {
    label: 'La musique', title: 'Comment la soirée continue-t-elle ?',
    description: 'La musique peut accompagner les échanges ou emmener tout le monde sur la piste.',
    options: [
      ['Une playlist préparée ensemble', 1, 'Vos morceaux, avec un proche pour gérer le son.'],
      ['Un DJ pour la soirée', 3, 'Une personne dédiée aux transitions et à la piste.'],
    ],
  },
];

const game = document.querySelector('.wedding-game');
if (game) {
  const find = (name) => game.querySelector(`[data-game-${name}]`);
  const open = find('open');
  const board = document.getElementById('wedding-game-board');
  const heading = find('heading');
  const choices = find('choices');
  const back = find('back');
  const reset = find('reset');
  const status = find('status');
  const props = game.querySelectorAll('[data-game-prop]');
  const picks = [];

  const creditLabel = (amount) => `${amount} crédit${amount === 1 ? '' : 's'}`;
  const remainingLabel = (left) => left < 0
    ? `${creditLabel(-left)} de dépassement`
    : `${creditLabel(left)} en réserve`;

  function render() {
    const turn = picks.length;
    const left = budget - picks.reduce((sum, option) => sum + option[1], 0);
    const complete = turn === stages.length;
    const counter = find('budget');
    counter.textContent = `${left < 0 ? `−${-left}` : left} / ${budget} crédits`;
    counter.classList.toggle('is-over', left < 0);
    status.textContent = `Budget fictif : ${remainingLabel(left)}.`;
    props.forEach((prop, index) => prop.classList.toggle('is-placed', index < turn));
    choices.replaceChildren();
    back.hidden = turn === 0;
    reset.hidden = !complete;
    find('guide').hidden = !complete;

    if (complete) {
      find('step').textContent = 'Bilan · 4 décisions sur 4';
      heading.textContent = left < 0
        ? 'Un choix à réajuster ?'
        : left === 0 ? 'Votre budget est réparti.' : 'Il vous reste une marge.';
      find('description').textContent = `${remainingLabel(left)}. ${
        left < 0
          ? 'Un autre équilibre est possible en revenant sur vos choix.'
          : 'Les frais de déplacement, d’installation ou les heures supplémentaires sont de bons points à vérifier dans un vrai devis.'
      }`;
      const list = document.createElement('ul');
      for (const [index, [name, cost]] of picks.entries()) {
        const item = document.createElement('li');
        item.textContent = `${stages[index].label} : ${name} (${creditLabel(cost)})`;
        list.append(item);
      }
      choices.append(list);
    } else {
      const { label, title, description, options } = stages[turn];
      find('step').textContent = `Étape ${turn + 1} sur ${stages.length} · ${label}`;
      heading.textContent = title;
      find('description').textContent = description;
      for (const option of options) {
        const [name, cost, detail] = option;
        const button = document.createElement('button');
        button.type = 'button';
        const nameNode = document.createElement('strong');
        nameNode.textContent = name;
        const costNode = document.createElement('span');
        costNode.className = 'wedding-game__cost';
        costNode.textContent = creditLabel(cost);
        const detailNode = document.createElement('span');
        detailNode.className = 'wedding-game__detail';
        detailNode.textContent = detail;
        button.append(nameNode, costNode, detailNode);
        button.addEventListener('click', () => {
          picks.push(option);
          render();
        });
        choices.append(button);
      }
    }
    heading.focus();
  }

  function toggle(visible) {
    open.setAttribute('aria-expanded', String(visible));
    board.hidden = !visible;
    if (visible) render();
    else open.focus();
  }

  open.addEventListener('click', () => toggle(board.hidden));
  back.addEventListener('click', () => {
    picks.pop();
    render();
  });
  reset.addEventListener('click', () => {
    picks.length = 0;
    render();
  });
  find('close').addEventListener('click', () => toggle(false));
  open.hidden = false;
}
