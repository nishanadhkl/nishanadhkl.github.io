// The two images are static captures. All annotations are in 400 × 600 canvas coordinates.
const panel = document.querySelector('#explanation')
const fields = [...panel.querySelectorAll('h3, p, dd')]
const stages = [
  fields.map(field => field.textContent),
  ['Browser processing', 'The browser fits the decoded pixels onto a 400 × 600 canvas. The dashed outline shows the area the model receives.',
    'The canvas lives in browser memory while the preview is active.',
    'Change modes to clear the preview. With a personal photo, you can also choose Remove Photo.',
    'The sample task uses this canvas size. Live video has different dimensions.'],
  ['Pose landmarks', 'MediaPipe reads the image and estimates body positions. Four dots show the shoulder and hip coordinates used as guides for clothing.',
    'Estimation runs in the browser. Photo guides can remain in memory while you adjust the preview. Changing modes clears the preview state.',
    'Choose the mannequin to avoid processing a personal image.',
    'These four coordinates come from a run on this sample, rounded to pixels. The lines are annotations.'],
  ['Garment placement', 'The shoulder positions guide where to draw the top. The dashed box shows its position and size, including transparent space around the fabric.',
    'The browser holds the drawing settings for the current preview. Switching modes resets the preview.',
    'Drag the top or adjust its position and size with sliders.',
    'The sample drawing started at (135, 100) and measured 124 × 164 pixels. This is a drawing area, not a body measurement.'],
  ['Rendered preview', 'The browser draws the garment over the mannequin to show the outfit. The guide points are no longer visible.',
    'The combined image stays in the browser during preview. A file you choose to download can remain on your device.',
    'Switch modes to clear the preview. Stop Camera ends a live stream.',
    'This is the sample output. Network checks cover tested paths, not every browser or future version.']
]
function showStage() {
  const index = [...document.querySelectorAll('#steps input')].findIndex(input => input.checked)
  const visible = {frame: index === 1, points: index === 2 || index === 3, box: index === 3}
  for (const [id, show] of Object.entries(visible)) {
    document.getElementById(id).setAttribute('visibility', show ? 'visible' : 'hidden')
  }
  document.querySelector('#sample').setAttribute('href', index >= 3 ? 'final.png' : 'raw.png')
  document.querySelector('#scene').textContent = stages[index][1]
  fields.forEach((field, i) => { field.textContent = stages[index][i] })
}

function describeScenario() {
  const [data, recipient, purpose, retention] = document.querySelectorAll('#conditions select')
  const actor = ['Your device', 'The retailer', 'A third-party analytics provider'][recipient.selectedIndex]
  const action = recipient.selectedIndex === 0 ? 'use' : 'receive and use'
  const duration = ['only for this session', 'for 30 days', 'indefinitely'][retention.selectedIndex]
  const pronoun = data.selectedIndex === 0 ? 'it' : 'them'
  document.querySelector('#scenario').textContent =
    `${actor} would ${action} your ${data.value.toLowerCase()} for ${purpose.value.toLowerCase()} and keep ${pronoun} ${duration}.`
}
document.querySelector('#steps').addEventListener('change', showStage)
document.querySelector('#conditions').addEventListener('change', describeScenario)
window.addEventListener('pageshow', () => {
  showStage()
  describeScenario()
})

// Freeze the first scenario while the original controls edit the second.
const compare = document.querySelector('#compare')
const inputs = [...document.querySelectorAll('#conditions select')]
const difference = document.querySelector('#difference')
let saved = null
function showDifference() {
  if (!saved) return
  const changes = inputs.flatMap((input, i) => saved[i] === input.value ? [] :
    [input.parentElement.firstChild.textContent + ' changed from ' + saved[i] + ' to ' + input.value + '.'])
  difference.textContent = changes.join(' ') || 'Both scenarios match. Change a setting above to compare.'
}
compare.addEventListener('click', () => {
  saved = saved ? null : inputs.map(input => input.value)
  compare.setAttribute('aria-expanded', String(!!saved))
  compare.textContent = saved ? 'End comparison' : 'Save scenario A and compare'
  document.querySelector('#baseline p').textContent = document.querySelector('#scenario').textContent
  for (const node of document.querySelectorAll('#baseline, #current, #difference')) node.hidden = !saved
  showDifference()
})
document.querySelector('#conditions').addEventListener('change', showDifference)
window.addEventListener('pageshow', showDifference)

const modes = document.querySelector('#modes')
const ledger = document.querySelector('#ledger')
let mode, downloaded, permission
function render(message) {
  const photo = mode === 'photo'
  const video = mode === 'video'
  const active = photo || video || mode === 'sample'
  const left = mode === 'away'
  modes.disabled = left
  for (const input of modes.querySelectorAll('input')) input.checked = input.value === mode
  document.querySelector('#save').disabled = !photo && mode !== 'sample'
  document.querySelector('#stop').disabled = !video
  document.querySelector('#remove').disabled = !photo
  document.querySelector('#leave').disabled = left
  const rows = [
    ['Original photograph', 'Kept', photo ? 'The app uses a copy. The original stays on your device.' : 'App copy cleared. The original stays on your device.'],
    ['Camera frames', video ? 'Live' : 'Off', video ? 'Each frame replaces the last.' : 'No frames arriving in this example.'],
    ['Derived pose landmarks', video || photo ? 'In use' : 'Cleared', video || photo ? 'Temporary points guide placement.' : 'Another app could store points independently.'],
    ['Rendered preview', active ? 'Visible' : 'Cleared', active ? (video ? 'Live overlay.' : photo ? 'Photo with garment.' : 'Mannequin with preset placement.') : 'The display is empty.'],
    ['Downloaded images', downloaded ? 'Kept' : 'None', downloaded ? 'Saved copies remain outside the app.' : 'Only photo and mannequin previews can be saved here.'],
    ['Browser permissions', permission ? 'Remembered' : 'Unasked', permission ? 'Duration depends on browser and settings.' : 'No simulated camera grant yet.']
  ]
  ledger.replaceChildren()
  for (const [name, state, detail] of rows) {
    const term = document.createElement('dt')
    const description = document.createElement('dd')
    const label = document.createElement('strong')
    term.textContent = name
    label.textContent = state
    label.dataset.kind = ['Kept', 'Remembered'].includes(state) ? 'retained' :
      ['In use', 'Live', 'Visible'].includes(state) ? 'active' : 'inactive'
    description.append(label, ' ', detail)
    ledger.append(term, description)
  }
  document.querySelector('#event').textContent = message +
    (downloaded ? ' Saved copies remain.' : '') +
    (permission && !video ? ' Camera permission remains in this example.' : '')
}
function resetExample() {
  mode = 'photo'
  downloaded = permission = false
  render('Photo preview. The app holds a working copy and temporary pose points.')
}
modes.addEventListener('change', event => {
  const before = mode
  mode = event.target.value
  if (mode === 'video') permission = true
  const previous = {video:'Capture stopped and live points cleared. ', photo:'Previous photo and points cleared. ', sample:'Mannequin cleared. '}
  const next = {video:'Simulated camera on. New points follow each frame.', photo:'New photo and points loaded.', sample:'Mannequin on. No personal pose points in use.'}
  render((previous[before] || '') + next[mode])
})
document.querySelector('#save').onclick = () => {
  downloaded = true
  render('Simulated download of the rendered image. No file was created.')
}
for (const [id, message] of [
  ['remove', 'Photo copy, points and preview cleared. The original stays on your device.'],
  ['stop', 'Capture stopped. This example also clears the points and display.'],
  ['leave', 'You left. Temporary data cleared. Reset to try a new session.']
]) {
  document.getElementById(id).onclick = () => {
    mode = id === 'leave' ? 'away' : 'idle'
    render(message)
    document.querySelector(id === 'leave' ? '#reset' : '#modes input').focus()
  }
}
document.querySelector('#reset').onclick = resetExample
resetExample()
