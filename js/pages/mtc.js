// Meet the crew page.
//
// When the crew send their details, type them between the quotes below.
// Anything left as '' stays as a placeholder.
//   photo:     put the picture in the assets folder, e.g. 'assets/luqman.jpg'
//   github, linkedin, portfolio: the profile address, e.g. 'https://github.com/username'
const CREW = [
  {
    name: 'Luqman',
    fullName: 'Luqman Bin Mohamed Azhar',
    role: 'Project Manager, Programmer',
    photo: 'assets/luqman.jpg',
    github: 'https://github.com/LuqmanDotHTML',
    linkedin: 'https://www.linkedin.com/in/luqman-azhar-bb3968372/',
    portfolio: 'https://luqdev.pages.dev'
  },
  { name: 'Asyraaf', fullName: '', role: '', photo: '', github: '', linkedin: '', portfolio: '' },
  { name: 'Bazli', fullName: '', role: '', photo: '', github: '', linkedin: '', portfolio: '' },
  {
    name: 'Syed Aiman',
    fullName: 'Syed Aiman Aqil Bin Syed Azhar',
    role: 'System Designer',
    photo: '',
    github: 'https://github.com/AimanAqil2',
    linkedin: 'https://www.linkedin.com/in/syed-aiman-aqil-603b83406/',
    portfolio: 'https://syedaqil.pages.dev/'
  }
];

const PERSON_ICON = `
  <svg viewBox="0 0 24 24" width="34" height="34" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
  </svg>`;

/** A working link once an address is filled in, otherwise a dashed placeholder. */
function profileLink(label, address) {
  if (!address) return `<span class="profile-link is-empty">${label}</span>`;
  const url = /^https?:\/\//i.test(address) ? address : `https://${address}`;
  return `<a class="profile-link" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
}

function renderTeam() {
  $('#team').innerHTML = CREW.map(person => `
    <article class="card profile">
      <div class="profile-photo">
        ${person.photo
          ? `<img src="${esc(person.photo)}" alt="Photo of ${esc(person.fullName || person.name)}">`
          : `<div>${PERSON_ICON}<span>Photo</span></div>`}
      </div>
      <h2 class="${person.fullName ? '' : 'placeholder'}">${esc(person.fullName || `${person.name}'s full name`)}</h2>
      <p class="profile-role ${person.role ? '' : 'placeholder'}">${esc(person.role || 'Role in project')}</p>
      <div class="profile-links">
        ${profileLink('GitHub', person.github)}
        ${profileLink('LinkedIn', person.linkedin)}
        ${profileLink('Portfolio', person.portfolio)}
      </div>
    </article>`).join('');
}

renderTeam();
