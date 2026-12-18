import { FerryArt } from './ferries.js';

function startGroup(catalog, title, clue) {
    const section = document.createElement('section');
    section.setAttribute('aria-label', title);
    const heading = document.createElement('h3');
    heading.textContent = title;
    section.append(heading);
    if (clue) {
        const description = document.createElement('p');
        description.textContent = clue;
        section.append(description);
    }
    const list = document.createElement('ul');
    list.setAttribute('aria-label', title);
    section.append(list);
    catalog.append(section);
    return list;
}

function illustration(subject, index, paint) {
    const picture = document.createElement('canvas');
    picture.width = subject === 'ferry' ? 900 : 300;
    picture.height = subject === 'ferry' ? 312 : 200;
    picture.className = subject;
    picture.setAttribute('aria-hidden', 'true');
    paint(picture, subject, index);
    return picture;
}

// Reuse the scene's portraits. Each collection is painted only on its first visit.
export function fillCatalog(catalog, { collections, subjects, fleet, draws }, paint) {
    const groups = catalog.closest('#fleetGuide') ? [0] : [1, 2, 3];
    const compact = catalog.closest('#oddsGuide');
    for (const group of groups) {
        const subject = subjects[group];
        const ship = subject === 'ferry';
        let list;
        collections[group].forEach(({ name, place }, index) => {
            if (ship && fleet[index - 1]?.[1] !== place) {
                list = startGroup(catalog, place + ' class', FerryArt.classes[place].clue);
            }
            if (!list) list = startGroup(catalog, document.getElementById(subject + 'Label').textContent);
            const item = document.createElement('li');
            item.dataset.group = group;
            item.dataset.index = index;
            const label = document.createElement('small');
            const chance = draws[group].label(index);
            const location = ship ? fleet[index][3] : place;
            label.textContent = compact ? chance : location + ' · ' + chance;
            const badge = document.createElement('span');
            badge.textContent = 'Yours';
            item.append(illustration(subject, index, paint), name, label, badge);
            list.append(item);
        });
    }
}

export function markSightings(trip) {
    for (const item of document.querySelectorAll('.catalog li')) {
        const selected = trip[item.dataset.group] === Number(item.dataset.index);
        item.setAttribute('aria-current', selected);
        item.querySelector('span').hidden = !selected;
    }
}
